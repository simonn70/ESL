import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { syncTag } from "@/lib/stempassTagSync";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "view" });
  if (auth.error) return auth.error;

  const attendee = await StemPassAttendee.findOne({ _id: params.id, organizationId: auth.admin.organizationId })
    .populate("eventId", "name venue startDateTime status")
    .lean();

  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  return NextResponse.json({ attendee });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "edit" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const attendee = await StemPassAttendee.findOne({ _id: params.id, organizationId: auth.admin.organizationId });
  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  const allowed = ["firstName", "lastName", "email", "phone", "company", "team", "role", "status", "metadata"];
  allowed.forEach((key) => {
    if (body[key] !== undefined) attendee[key] = key === "email" ? String(body[key]).toLowerCase() : body[key];
  });

  await attendee.save();
  if (attendee.tagId && body.team !== undefined) await syncTag(attendee.tagId.toString(), auth.admin.organizationId);
  return NextResponse.json({ attendee });
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "edit" });
  if (auth.error) return auth.error;

  const attendee = await StemPassAttendee.findOne({ _id: params.id, organizationId: auth.admin.organizationId });
  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  if (attendee.tagId) {
    await StemPassTag.findOneAndUpdate({ _id: attendee.tagId, organizationId: auth.admin.organizationId }, {
      status: "available",
      eventId: null,
      attendeeId: null,
      syncStatus: "not_synced",
      lastPayload: null,
    });
  }

  await attendee.deleteOne();
  return NextResponse.json({ deleted: true });
}
