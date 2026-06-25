import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassCheckInLog from "@/app/api/model/stempassCheckInLog.model";
import StemPassSeat from "@/app/api/model/stempassSeat.model";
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

  if (type === "seat-occupancy") {
    const seats = await StemPassSeat.find({ eventId }).sort({ section: 1, row: 1, number: 1 }).lean();
    rows = seats.map((seat) => ({
      label: seat.label,
      section: seat.section,
      row: seat.row,
      number: seat.number,
      type: seat.type,
      status: seat.status,
      attendeeId: seat.attendeeId || "",
    }));
  } else if (type === "check-in-timeline") {
    const logs = await StemPassCheckInLog.find({ eventId }).sort({ createdAt: 1 }).lean();
    rows = logs.map((log) => ({
      createdAt: log.createdAt,
      status: log.status,
      message: log.message,
      attendeeId: log.attendeeId || "",
    }));
  } else {
    const statusFilter = type === "no-shows" ? { status: "no_show" } : {};
    const attendees = await StemPassAttendee.find({ eventId, ...statusFilter }).sort({ lastName: 1 }).lean();
    rows = attendees.map((attendee) => ({
      firstName: attendee.firstName,
      lastName: attendee.lastName,
      email: attendee.email,
      phone: attendee.phone,
      company: attendee.company,
      role: attendee.role,
      status: attendee.status,
      seatLabel: attendee.seatLabel,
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
