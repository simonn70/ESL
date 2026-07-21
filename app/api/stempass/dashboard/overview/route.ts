import { NextRequest, NextResponse } from "next/server";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import OutboxJob from "@/app/api/model/outboxJob.model";
import UsageEvent from "@/app/api/model/usageEvent.model";
import Organization from "@/app/api/model/organization.model";
import { Types } from "mongoose";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "view" });
  if (auth.error) return auth.error;
  const organizationId = auth.admin.organizationId;
  const organizationObjectId = new Types.ObjectId(organizationId);
  const now = new Date();
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const events: any[] = await StemPassEvent.find({ organizationId, status: { $ne: "archived" } })
    .sort({ startDateTime: 1 }).select("name venue status startDateTime endDateTime capacity").lean();
  const activeEvents = events.filter((event) => ["scheduled", "live"].includes(event.status) && new Date(event.endDateTime) >= today);
  const activeIds = activeEvents.map((event) => event._id);

  const [attendeeGroups, tagGroups, todayCheckIns, recentCheckIns, tagsAvailable, tagsOffline, syncIssues, usage, organization]: any[] = await Promise.all([
    StemPassAttendee.aggregate([
      { $match: { organizationId: organizationObjectId, eventId: { $in: activeIds }, status: { $ne: "cancelled" } } },
      { $group: { _id: "$eventId", registrations: { $sum: 1 }, checkedIn: { $sum: { $cond: [{ $eq: ["$status", "checked_in"] }, 1, 0] } } } },
    ]),
    StemPassTag.aggregate([
      { $match: { organizationId: organizationObjectId, eventId: { $in: activeIds }, status: "assigned" } },
      { $group: { _id: "$eventId", assigned: { $sum: 1 } } },
    ]),
    StemPassAttendee.countDocuments({ organizationId, checkedInAt: { $gte: today, $lt: tomorrow } }),
    StemPassAttendee.find({ organizationId, checkedInAt: { $ne: null } }).sort({ checkedInAt: -1 }).limit(6).select("firstName lastName company checkedInAt eventId tagCode").populate("eventId", "name").lean(),
    StemPassTag.countDocuments({ organizationId, status: "available" }),
    StemPassTag.countDocuments({ organizationId, status: "offline" }),
    OutboxJob.countDocuments({ organizationId, status: { $in: ["failed", "pending"] }, type: "tag.sync" }),
    UsageEvent.aggregate([{ $match: { organizationId: organizationObjectId, status: { $in: ["billable", "reported"] }, occurredAt: { $gte: monthStart } } }, { $group: { _id: "$currency", amount: { $sum: { $multiply: ["$quantity", "$unitAmount"] } }, count: { $sum: "$quantity" } } }]),
    Organization.findById(organizationId).select("name currency").lean(),
  ]);

  const attendeeMap = new Map(attendeeGroups.map((row: any) => [String(row._id), row]));
  const tagMap = new Map(tagGroups.map((row: any) => [String(row._id), row.assigned]));
  const eventRows = activeEvents.slice(0, 8).map((event) => {
    const attendance: any = attendeeMap.get(String(event._id)) || { registrations: 0, checkedIn: 0 };
    return { ...event, registrations: attendance.registrations, checkedIn: attendance.checkedIn, tagsAssigned: tagMap.get(String(event._id)) || 0 };
  });
  const totalRegistrations = attendeeGroups.reduce((sum: number, row: any) => sum + row.registrations, 0);
  const totalAssigned = tagGroups.reduce((sum: number, row: any) => sum + row.assigned, 0);
  const alerts = [
    tagsOffline ? { tone: "warning", label: `${tagsOffline} tag${tagsOffline === 1 ? "" : "s"} offline`, href: "/dashboard/admin/tags" } : null,
    syncIssues ? { tone: "danger", label: `${syncIssues} tag sync job${syncIssues === 1 ? "" : "s"} need attention`, href: "/dashboard/admin/tags" } : null,
    activeEvents.length === 0 ? { tone: "info", label: "No live or upcoming events", href: "/dashboard/admin/events/new" } : null,
  ].filter(Boolean);

  return NextResponse.json({
    organization: { name: organization?.name || "Organization", currency: organization?.currency || "USD" },
    metrics: { activeEvents: activeEvents.length, totalEvents: events.length, registrations: totalRegistrations, todayCheckIns, tagsAssigned: totalAssigned, tagsAvailable, usageAmount: usage[0]?.amount || 0, usageCount: usage[0]?.count || 0, usageCurrency: usage[0]?._id || organization?.currency || "USD" },
    events: eventRows,
    recentCheckIns,
    alerts,
  });
}
