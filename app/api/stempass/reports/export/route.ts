import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassCheckInLog from "@/app/api/model/stempassCheckInLog.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { toCsv } from "@/lib/stempassTokens";

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "reports", action: "export" });
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  const type = searchParams.get("type") || "attendance";
  const format = searchParams.get("format") || "csv";
  if (!eventId) return NextResponse.json({ error: "eventId is required" }, { status: 400 });

  let rows: Record<string, unknown>[] = [];

  if (type === "tag-assignments") {
    const tags = await StemPassTag.find({ organizationId: auth.admin.organizationId, eventId }).sort({ code: 1 }).lean();
    rows = tags.map((tag) => ({
      code: tag.code,
      label: tag.label,
      externalId: tag.externalId,
      status: tag.status,
      attendeeId: tag.attendeeId || "",
      syncStatus: tag.syncStatus,
      lastSyncedAt: tag.lastSyncedAt || "",
    }));
  } else if (type === "check-in-timeline") {
    const logs = await StemPassCheckInLog.find({ organizationId: auth.admin.organizationId, eventId }).sort({ createdAt: 1 }).lean();
    rows = logs.map((log) => ({
      createdAt: log.createdAt,
      status: log.status,
      message: log.message,
      attendeeId: log.attendeeId || "",
    }));
  } else {
    const statusFilter = type === "no-shows" ? { status: "no_show" } : {};
    const attendees = await StemPassAttendee.find({ organizationId: auth.admin.organizationId, eventId, ...statusFilter }).sort({ lastName: 1 }).lean();
    rows = attendees.map((attendee) => ({
      firstName: attendee.firstName,
      lastName: attendee.lastName,
      email: attendee.email,
      phone: attendee.phone,
      company: attendee.company,
      team: attendee.team,
      role: attendee.role,
      status: attendee.status,
      tagCode: attendee.tagCode,
      checkedInAt: attendee.checkedInAt || "",
    }));
  }

  if (format === "json") {
    return NextResponse.json({ type, rows });
  }

  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="stempass-${type}.csv"`,
    },
  });
}
