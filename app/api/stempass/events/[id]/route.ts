import { NextRequest, NextResponse } from "next/server";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { syncTag } from "@/lib/stempassTagSync";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "view" });
  if (auth.error) return auth.error;

  const event = await StemPassEvent.findOne({ _id: params.id, organizationId: auth.admin.organizationId }).lean();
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
    "tagContent",
    "venue",
    "capacity",
    "registrationSettings",
    "qrSettings",
    "branding",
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

  const event = await StemPassEvent.findOneAndUpdate({ _id: params.id, organizationId: auth.admin.organizationId }, updates, {
    new: true,
    runValidators: true,
  });

  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  if (body.tagContent !== undefined) {
    const assignedTags = await StemPassTag.find({ organizationId: auth.admin.organizationId, eventId: params.id, status: "assigned" }).select("_id").lean();
    await Promise.all(assignedTags.map((tag: any) => syncTag(tag._id.toString(), auth.admin.organizationId)));
  }

  return NextResponse.json({ event });
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "delete" });
  if (auth.error) return auth.error;

  const attendeeCount = await StemPassAttendee.countDocuments({ organizationId: auth.admin.organizationId, eventId: params.id });
  const update = attendeeCount > 0 ? { status: "archived", updatedBy: auth.admin.id } : { status: "archived", updatedBy: auth.admin.id };
  const event = await StemPassEvent.findOneAndUpdate({ _id: params.id, organizationId: auth.admin.organizationId }, update, { new: true });

  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  return NextResponse.json({ event, archived: true });
}
