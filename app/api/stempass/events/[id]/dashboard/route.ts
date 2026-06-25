import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassCheckInLog from "@/app/api/model/stempassCheckInLog.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassSeat from "@/app/api/model/stempassSeat.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "view" });
  if (auth.error) return auth.error;

  const event = await StemPassEvent.findById(params.id).lean() as any;
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const [
    totalAttendees,
    checkedIn,
    pending,
    noShows,
    seatsFilled,
    seatsAvailable,
    recentCheckIns,
    seatSummary,
    timeline,
  ] = await Promise.all([
    StemPassAttendee.countDocuments({ eventId: params.id }),
    StemPassAttendee.countDocuments({ eventId: params.id, status: "checked_in" }),
    StemPassAttendee.countDocuments({ eventId: params.id, status: { $in: ["registered", "pending"] } }),
    StemPassAttendee.countDocuments({ eventId: params.id, status: "no_show" }),
    StemPassSeat.countDocuments({ eventId: params.id, status: "assigned" }),
    StemPassSeat.countDocuments({ eventId: params.id, status: "available" }),
    StemPassAttendee.find({ eventId: params.id, status: "checked_in" })
      .sort({ checkedInAt: -1 })
      .limit(8)
      .select("firstName lastName company seatLabel checkedInAt")
      .lean(),
    StemPassSeat.aggregate([
      { $match: { eventId: event._id } },
      { $group: { _id: { section: "$section", status: "$status" }, count: { $sum: 1 } } },
    ]),
    StemPassCheckInLog.aggregate([
      { $match: { eventId: event._id, status: "success" } },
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
    seatsAvailable + seatsFilled >= Math.min(Number(event.capacity || 0), totalAttendees || Number(event.capacity || 0)),
    totalAttendees > 0,
    event.checkInStartTime && event.checkInEndTime,
  ];
  const eventReadinessScore = Math.round(
    (readinessInputs.filter(Boolean).length / readinessInputs.length) * 100
  );

  const queueWarnings = [
    checkedIn > 0 && checkInRate < 35 ? "Check-in pace is below target" : "",
    seatsAvailable < 10 && seatsFilled > 0 ? "Low available seat inventory" : "",
  ].filter(Boolean);

  return NextResponse.json({
    event,
    metrics: {
      totalAttendees,
      checkedIn,
      pending,
      noShows,
      seatsFilled,
      seatsAvailable,
      checkInRate,
      recentCheckIns,
      queueWarnings,
      eventReadinessScore,
      seatOccupancySummary: seatSummary,
      checkInTimeline: timeline.map((item) => ({ label: item._id, count: item.count })),
    },
  });
}
