import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassRegistrationToken from "@/app/api/model/stempassRegistrationToken.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { generateQrToken, hashQrToken } from "@/lib/stempassTokens";

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "view" });
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  const status = searchParams.get("status");
  const company = searchParams.get("company");
  const search = searchParams.get("search");
  const checkedIn = searchParams.get("checkedIn");

  const query: Record<string, unknown> = { organizationId: auth.admin.organizationId };
  if (eventId) query.eventId = eventId;
  if (status) query.status = status;
  if (company) query.company = company;
  if (checkedIn === "true") query.checkedInAt = { $ne: null };
  if (checkedIn === "false") query.checkedInAt = null;
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: "i" } },
      { lastName: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { company: { $regex: search, $options: "i" } },
      { team: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }

  const attendees = await StemPassAttendee.find(query)
    .sort({ createdAt: -1 })
    .populate("eventId", "name venue startDateTime status")
    .lean();

  return NextResponse.json({ attendees });
}

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "create" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const eventId = body.eventId;
  const firstName = String(body.firstName || "").trim();
  const lastName = String(body.lastName || "").trim();
  const email = String(body.email || "").toLowerCase().trim();
  const team = String(body.team || "").trim();

  if (!eventId || !firstName || !lastName || !email || !team) {
    return NextResponse.json({ error: "Event, first name, last name, email, and team are required" }, { status: 400 });
  }

  const event = await StemPassEvent.findOne({ _id: eventId, organizationId: auth.admin.organizationId });
  if (!event || event.status === "archived") {
    return NextResponse.json({ error: "Event not found or archived" }, { status: 404 });
  }

  const duplicate = await StemPassAttendee.findOne({ organizationId: auth.admin.organizationId, eventId, email });
  if (duplicate) {
    return NextResponse.json({ error: "This attendee already exists for the selected event" }, { status: 409 });
  }

  const token = generateQrToken();
  const tokenHash = hashQrToken(token);
  const expiresAt = event.qrSettings?.expiresAt ? new Date(event.qrSettings.expiresAt) : null;

  const attendee = await StemPassAttendee.create({
    organizationId: auth.admin.organizationId,
    eventId,
    firstName,
    lastName,
    email,
    phone: body.phone || "",
    company: body.company || "",
    team,
    role: body.role || "guest",
    status: body.status || "registered",
    qrTokenHash: tokenHash,
    metadata: body.metadata || {},
  });

  await StemPassRegistrationToken.create({
    organizationId: auth.admin.organizationId,
    eventId,
    attendeeId: attendee._id,
    tokenHash,
    expiresAt,
  });

  return NextResponse.json({ attendee, qrToken: token }, { status: 201 });
}
