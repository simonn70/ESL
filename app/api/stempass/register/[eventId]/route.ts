import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassRegistrationToken from "@/app/api/model/stempassRegistrationToken.model";
import { connectToDB } from "@/lib/connect";
import { generateQrToken, hashQrToken } from "@/lib/stempassTokens";

const isOpen = (event: any) =>
  Boolean(event?.registrationSettings?.open) && !["archived", "closed"].includes(event?.status);

// Public: returns event info + whether self-registration is open.
export async function GET(_request: NextRequest, { params }: { params: { eventId: string } }) {
  await connectToDB();
  const event = await StemPassEvent.findById(params.eventId).lean();
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  return NextResponse.json({
    event: {
      name: (event as any).name,
      venue: (event as any).venue,
      startDateTime: (event as any).startDateTime,
      endDateTime: (event as any).endDateTime,
    },
    registrationOpen: isOpen(event),
  });
}

// Public: an attendee self-registers and receives their pass token.
export async function POST(request: NextRequest, { params }: { params: { eventId: string } }) {
  await connectToDB();

  const event = await StemPassEvent.findById(params.eventId);
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (!isOpen(event)) {
    return NextResponse.json({ error: "Registration is closed for this event" }, { status: 403 });
  }

  const body = await request.json();
  const firstName = String(body.firstName || "").trim();
  const lastName = String(body.lastName || "").trim();
  const email = String(body.email || "").toLowerCase().trim();

  if (!firstName || !lastName || !email) {
    return NextResponse.json({ error: "First name, last name, and email are required" }, { status: 400 });
  }

  const duplicate = await StemPassAttendee.findOne({ eventId: params.eventId, email });
  if (duplicate) {
    return NextResponse.json({ error: "This email is already registered for this event" }, { status: 409 });
  }

  // Respect capacity for self-registration.
  const count = await StemPassAttendee.countDocuments({ eventId: params.eventId, status: { $ne: "cancelled" } });
  if (event.capacity && count >= event.capacity) {
    return NextResponse.json({ error: "This event is at capacity" }, { status: 409 });
  }

  const token = generateQrToken();
  const tokenHash = hashQrToken(token);
  const expiresAt = event.qrSettings?.expiresAt ? new Date(event.qrSettings.expiresAt) : null;

  const attendee = await StemPassAttendee.create({
    eventId: params.eventId,
    firstName,
    lastName,
    email,
    phone: body.phone || "",
    company: body.company || "",
    role: "guest",
    status: "registered",
    qrTokenHash: tokenHash,
  });

  await StemPassRegistrationToken.create({
    eventId: params.eventId,
    attendeeId: attendee._id,
    tokenHash,
    expiresAt,
  });

  return NextResponse.json({ qrToken: token }, { status: 201 });
}
