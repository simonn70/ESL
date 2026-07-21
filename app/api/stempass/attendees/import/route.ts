import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassRegistrationToken from "@/app/api/model/stempassRegistrationToken.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { generateQrToken, hashQrToken } from "@/lib/stempassTokens";

const splitCsvLine = (line: string) => line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "attendees", action: "import" });
  if (auth.error) return auth.error;

  const { eventId, csv } = await request.json();
  if (!eventId || !csv) {
    return NextResponse.json({ error: "eventId and csv are required" }, { status: 400 });
  }

  const event = await StemPassEvent.findOne({ _id: eventId, organizationId: auth.admin.organizationId });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const lines = String(csv).split(/\r?\n/).filter(Boolean);
  const headers = splitCsvLine(lines.shift() || "").map((header) => header.toLowerCase());
  const created = [];
  const skipped = [];

  for (const line of lines) {
    const values = splitCsvLine(line);
    const row = headers.reduce<Record<string, string>>((acc, header, index) => {
      acc[header] = values[index] || "";
      return acc;
    }, {});

    const email = (row.email || "").toLowerCase().trim();
    const firstName = row.firstname || row.first_name || row.first || "";
    const lastName = row.lastname || row.last_name || row.last || "";
    const team = row.team || row.group || "";

    if (!email || !firstName || !lastName || !team) {
      skipped.push({ email, reason: "Missing required fields" });
      continue;
    }

    const exists = await StemPassAttendee.findOne({ organizationId: auth.admin.organizationId, eventId, email });
    if (exists) {
      skipped.push({ email, reason: "Duplicate attendee" });
      continue;
    }

    const token = generateQrToken();
    const tokenHash = hashQrToken(token);
    const attendee = await StemPassAttendee.create({
      organizationId: auth.admin.organizationId,
      eventId,
      firstName,
      lastName,
      email,
      phone: row.phone || "",
      company: row.company || "",
      team,
      role: row.role || "guest",
      status: "registered",
      qrTokenHash: tokenHash,
    });

    await StemPassRegistrationToken.create({ organizationId: auth.admin.organizationId, eventId, attendeeId: attendee._id, tokenHash });
    created.push({ attendee, qrToken: token });
  }

  return NextResponse.json({ created, skipped });
}
