import { NextRequest, NextResponse } from "next/server";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "view" });
  if (auth.error) return auth.error;

  const event = await StemPassEvent.findById(params.id).lean();
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  return NextResponse.json({ event });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "edit" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const updates: Record<string, unknown> = { updatedBy: auth.admin.id };
  const allowed = [
    "name",
    "description",
    "venue",
    "capacity",
    "registrationSettings",
    "qrSettings",
    "branding",
    "seatMapId",
  ];

  allowed.forEach((key) => {
    if (body[key] !== undefined) updates[key] = body[key];
  });

  ["startDateTime", "endDateTime", "checkInStartTime", "checkInEndTime"].forEach((key) => {
    if (body[key]) updates[key] = new Date(body[key]);
  });

  if (updates.capacity && Number(updates.capacity) < 1) {
    return NextResponse.json({ error: "Capacity must be at least 1" }, { status: 400 });
  }

  const event = await StemPassEvent.findByIdAndUpdate(params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  return NextResponse.json({ event });
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "delete" });
  if (auth.error) return auth.error;

  const attendeeCount = await StemPassAttendee.countDocuments({ eventId: params.id });
  const update = attendeeCount > 0 ? { status: "archived", updatedBy: auth.admin.id } : { status: "archived", updatedBy: auth.admin.id };
  const event = await StemPassEvent.findByIdAndUpdate(params.id, update, { new: true });

  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  return NextResponse.json({ event, archived: true });
}
