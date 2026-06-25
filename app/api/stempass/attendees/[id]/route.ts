import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassSeat from "@/app/api/model/stempassSeat.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "view" });
  if (auth.error) return auth.error;

  const attendee = await StemPassAttendee.findById(params.id)
    .populate("eventId", "name venue startDateTime status")
    .lean();

  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  return NextResponse.json({ attendee });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "edit" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const attendee = await StemPassAttendee.findById(params.id);
  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  const allowed = ["firstName", "lastName", "email", "phone", "company", "role", "status", "metadata"];
  allowed.forEach((key) => {
    if (body[key] !== undefined) attendee[key] = key === "email" ? String(body[key]).toLowerCase() : body[key];
  });

  await attendee.save();
  return NextResponse.json({ attendee });
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "edit" });
  if (auth.error) return auth.error;

  const attendee = await StemPassAttendee.findById(params.id);
  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  if (attendee.seatId) {
    await StemPassSeat.findByIdAndUpdate(attendee.seatId, {
      status: "available",
      attendeeId: null,
    });
  }

  await attendee.deleteOne();
  return NextResponse.json({ deleted: true });
}
