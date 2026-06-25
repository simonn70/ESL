import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassSeat from "@/app/api/model/stempassSeat.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "seats", action: "assign" });
  if (auth.error) return auth.error;

  const { attendeeId, preferVip = false } = await request.json();
  const attendee = await StemPassAttendee.findById(attendeeId);
  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  const typeFilter = preferVip || attendee.role?.toLowerCase() === "vip" ? ["vip", "standard"] : ["standard", "accessibility", "vip"];
  let assignedSeat = null;

  for (const type of typeFilter) {
    assignedSeat = await StemPassSeat.findOneAndUpdate(
      { eventId: attendee.eventId, status: "available", attendeeId: null, type },
      { status: "assigned", attendeeId: attendee._id },
      { new: true, sort: { section: 1, row: 1, number: 1 } }
    );
    if (assignedSeat) break;
  }

  if (!assignedSeat) return NextResponse.json({ error: "No available seats" }, { status: 409 });

  if (attendee.seatId && attendee.seatId.toString() !== assignedSeat._id.toString()) {
    await StemPassSeat.findByIdAndUpdate(attendee.seatId, { status: "available", attendeeId: null });
  }

  attendee.seatId = assignedSeat._id;
  attendee.seatLabel = assignedSeat.label;
  await attendee.save();

  return NextResponse.json({ attendee, seat: assignedSeat });
}
