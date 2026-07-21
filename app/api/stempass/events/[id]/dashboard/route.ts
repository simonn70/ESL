import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassCheckInLog from "@/app/api/model/stempassCheckInLog.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "view" });
  if (auth.error) return auth.error;

  const event = await StemPassEvent.findOne({ _id: params.id, organizationId: auth.admin.organizationId }).lean() as any;
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const [
    totalAttendees,
    checkedIn,
    pending,
    noShows,
    tagsAssigned,
    tagsAvailable,
    recentCheckIns,
    timeline,
  ] = await Promise.all([
    StemPassAttendee.countDocuments({ organizationId: auth.admin.organizationId, eventId: params.id }),
    StemPassAttendee.countDocuments({ organizationId: auth.admin.organizationId, eventId: params.id, status: "checked_in" }),
    StemPassAttendee.countDocuments({ organizationId: auth.admin.organizationId, eventId: params.id, status: { $in: ["registered", "pending"] } }),
    StemPassAttendee.countDocuments({ organizationId: auth.admin.organizationId, eventId: params.id, status: "no_show" }),
    StemPassTag.countDocuments({ organizationId: auth.admin.organizationId, eventId: params.id, status: "assigned" }),
    StemPassTag.countDocuments({ organizationId: auth.admin.organizationId, status: "available" }),
    StemPassAttendee.find({ organizationId: auth.admin.organizationId, eventId: params.id, status: "checked_in" })
      .sort({ checkedInAt: -1 })
      .limit(8)
      .select("firstName lastName company tagCode checkedInAt")
      .lean(),
    StemPassCheckInLog.aggregate([
      { $match: { organizationId: event.organizationId, eventId: event._id, status: "success" } },
      {
        $group: {
          _id: { $dateToString: { format: "%H:00", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const checkInRate = totalAttendees ? Math.round((checkedIn / totalAttendees) * 100) : 0;
  const readinessInputs = [
    event.status === "scheduled" || event.status === "live",
    tagsAssigned + tagsAvailable >= totalAttendees,
    totalAttendees > 0,
    event.checkInStartTime && event.checkInEndTime,
  ];
  const eventReadinessScore = Math.round(
    (readinessInputs.filter(Boolean).length / readinessInputs.length) * 100
  );

  const queueWarnings = [
    checkedIn > 0 && checkInRate < 35 ? "Check-in pace is below target" : "",
    tagsAvailable < Math.max(1, pending) ? "Available tag inventory may not cover remaining attendees" : "",
  ].filter(Boolean);

  return NextResponse.json({
    event,
    metrics: {
      totalAttendees,
      checkedIn,
      pending,
      noShows,
      tagsAssigned,
      tagsAvailable,
      checkInRate,
      recentCheckIns,
      queueWarnings,
      eventReadinessScore,
      checkInTimeline: timeline.map((item) => ({ label: item._id, count: item.count })),
    },
  });
}
