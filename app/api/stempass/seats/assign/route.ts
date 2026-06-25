import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassSeat from "@/app/api/model/stempassSeat.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "seats", action: "assign" });
  if (auth.error) return auth.error;

  const { attendeeId, seatId } = await request.json();
  if (!attendeeId || !seatId) {
    return NextResponse.json({ error: "attendeeId and seatId are required" }, { status: 400 });
  }

  const attendee = await StemPassAttendee.findById(attendeeId);
  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  const seat = await StemPassSeat.findOneAndUpdate(
    { _id: seatId, eventId: attendee.eventId, status: "available", attendeeId: null },
    { status: "assigned", attendeeId: attendee._id },
    { new: true }
  );

  if (!seat) {
    return NextResponse.json({ error: "Seat is unavailable or already assigned" }, { status: 409 });
  }

  if (attendee.seatId && attendee.seatId.toString() !== seat._id.toString()) {
    await StemPassSeat.findByIdAndUpdate(attendee.seatId, { status: "available", attendeeId: null });
  }

  attendee.seatId = seat._id;
  attendee.seatLabel = seat.label;
  await attendee.save();

  return NextResponse.json({ attendee, seat });
}
