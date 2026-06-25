import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassRegistrationToken from "@/app/api/model/stempassRegistrationToken.model";
import { connectToDB } from "@/lib/connect";
import { hashQrToken } from "@/lib/stempassTokens";

// Public endpoint: an attendee opens their pass via the raw token in the QR.
// No admin auth — possession of the token is the credential. Returns only the
// attendee's own minimal details (no email or contact info).
export async function GET(_request: NextRequest, { params }: { params: { token: string } }) {
  await connectToDB();

  const raw = decodeURIComponent(params.token || "");
  if (!raw) return NextResponse.json({ error: "Pass not found" }, { status: 404 });

  const tokenHash = hashQrToken(raw);
  const tokenRecord = await StemPassRegistrationToken.findOne({ tokenHash });
  if (!tokenRecord || tokenRecord.isRevoked) {
    return NextResponse.json({ error: "This pass is not valid" }, { status: 404 });
  }

  const expired = Boolean(tokenRecord.expiresAt && tokenRecord.expiresAt < new Date());

  const attendee = await StemPassAttendee.findById(tokenRecord.attendeeId).lean();
  const event = await StemPassEvent.findById(tokenRecord.eventId).lean();
  if (!attendee || !event) {
    return NextResponse.json({ error: "This pass is not valid" }, { status: 404 });
  }

  return NextResponse.json({
    pass: {
      expired,
      attendee: {
        firstName: (attendee as any).firstName,
        lastName: (attendee as any).lastName,
        company: (attendee as any).company || "",
        seatLabel: (attendee as any).seatLabel || "",
        status: (attendee as any).status,
        checkedInAt: (attendee as any).checkedInAt || null,
      },
      event: {
        name: (event as any).name,
        venue: (event as any).venue,
        startDateTime: (event as any).startDateTime,
        endDateTime: (event as any).endDateTime,
        status: (event as any).status,
      },
    },
  });
}
