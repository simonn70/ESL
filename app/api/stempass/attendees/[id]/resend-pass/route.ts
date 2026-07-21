import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassNotification from "@/app/api/model/stempassNotification.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "edit" });
  if (auth.error) return auth.error;

  const attendee = await StemPassAttendee.findOne({ _id: params.id, organizationId: auth.admin.organizationId });
  if (!attendee) return NextResponse.json({ error: "Attendee not found" }, { status: 404 });

  const notification = await StemPassNotification.create({
    organizationId: auth.admin.organizationId,
    eventId: attendee.eventId,
    attendeeId: attendee._id,
    type: "pass_resend",
    channel: "in_app",
    status: "queued",
    message: `Pass resend queued for ${attendee.firstName} ${attendee.lastName}`,
  });

  return NextResponse.json({
    message: "Pass resend queued. Email/SMS delivery can be connected from settings.",
    notification,
  });
}
