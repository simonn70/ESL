import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassCheckInLog from "@/app/api/model/stempassCheckInLog.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassRegistrationToken from "@/app/api/model/stempassRegistrationToken.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { hashQrToken } from "@/lib/stempassTokens";

const logScan = async (payload: {
  eventId?: string;
  attendeeId?: string;
  qrTokenHash: string;
  status: "success" | "duplicate" | "invalid" | "expired" | "blocked";
  message: string;
  checkedInBy?: string;
  deviceInfo?: object;
  organizationId?: string;
}) => {
  if (!payload.organizationId && payload.eventId) {
    const event: any = await StemPassEvent.findById(payload.eventId).select("organizationId").lean();
    payload.organizationId = event?.organizationId;
  }
  return StemPassCheckInLog.create(payload);
};

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "registration", action: "scan" });
  if (auth.error) return auth.error;

  const { token, eventId, deviceInfo = {} } = await request.json();
  if (!token || !eventId) {
    return NextResponse.json({ status: "invalid", error: "token and eventId are required" }, { status: 400 });
  }

  const qrTokenHash = hashQrToken(String(token));
  const event = await StemPassEvent.findOne({ _id: eventId, organizationId: auth.admin.organizationId });
  if (!event || event.status === "draft" || event.status === "archived") {
    await logScan({ eventId, qrTokenHash, status: "blocked", message: "Event is not open for check-in", checkedInBy: auth.admin.id, deviceInfo });
    return NextResponse.json({ status: "blocked", error: "Event is not open for check-in" }, { status: 400 });
  }

  const tokenRecord = await StemPassRegistrationToken.findOne({ organizationId: auth.admin.organizationId, eventId, tokenHash: qrTokenHash });
  if (!tokenRecord || tokenRecord.isRevoked) {
    await logScan({ eventId, qrTokenHash, status: "invalid", message: "Invalid QR token", checkedInBy: auth.admin.id, deviceInfo });
    return NextResponse.json({ status: "invalid", error: "Invalid QR token" }, { status: 404 });
  }

  if (tokenRecord.expiresAt && tokenRecord.expiresAt < new Date()) {
    await logScan({ eventId, attendeeId: tokenRecord.attendeeId, qrTokenHash, status: "expired", message: "QR token expired", checkedInBy: auth.admin.id, deviceInfo });
    return NextResponse.json({ status: "expired", error: "QR token expired" }, { status: 400 });
  }

  const now = new Date();
  if ((event.checkInStartTime && now < event.checkInStartTime) || (event.checkInEndTime && now > event.checkInEndTime)) {
    await logScan({ eventId, attendeeId: tokenRecord.attendeeId, qrTokenHash, status: "blocked", message: "Outside check-in window", checkedInBy: auth.admin.id, deviceInfo });
    return NextResponse.json({ status: "outside_check_in_window", error: "Outside check-in window" }, { status: 400 });
  }

  const attendee = await StemPassAttendee.findOne({ _id: tokenRecord.attendeeId, organizationId: auth.admin.organizationId, eventId });
  if (!attendee) {
    await logScan({ eventId, qrTokenHash, status: "invalid", message: "Token does not belong to this event", checkedInBy: auth.admin.id, deviceInfo });
    return NextResponse.json({ status: "wrong_event", error: "Token does not belong to this event" }, { status: 400 });
  }

  if (attendee.status === "cancelled") {
    await logScan({ eventId, attendeeId: attendee._id, qrTokenHash, status: "blocked", message: "Attendee registration is cancelled", checkedInBy: auth.admin.id, deviceInfo });
    return NextResponse.json({ status: "blocked", error: "Attendee registration is cancelled" }, { status: 400 });
  }

  if (attendee.checkedInAt || attendee.status === "checked_in") {
    await logScan({ eventId, attendeeId: attendee._id, qrTokenHash, status: "duplicate", message: "Attendee already checked in", checkedInBy: auth.admin.id, deviceInfo });
    return NextResponse.json({
      status: "already_checked_in",
      attendee,
      tagGuidance: attendee.tagCode || "No tag assigned",
    });
  }

  const updated = await StemPassAttendee.findOneAndUpdate(
    { _id: attendee._id, organizationId: auth.admin.organizationId, checkedInAt: null, status: { $ne: "checked_in" } },
    { status: "checked_in", checkedInAt: now, checkedInBy: auth.admin.id },
    { new: true }
  );

  if (!updated) {
    await logScan({ eventId, attendeeId: attendee._id, qrTokenHash, status: "duplicate", message: "Attendee already checked in", checkedInBy: auth.admin.id, deviceInfo });
    return NextResponse.json({ status: "already_checked_in", attendee });
  }

  await logScan({ eventId, attendeeId: attendee._id, qrTokenHash, status: "success", message: "Check-in successful", checkedInBy: auth.admin.id, deviceInfo });

  return NextResponse.json({
    status: "success",
    attendee: updated,
    tagGuidance: updated.tagCode || "No tag assigned",
  });
}
