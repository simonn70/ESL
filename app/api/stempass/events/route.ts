import { NextRequest, NextResponse } from "next/server";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "view" });
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const query: Record<string, unknown> = { organizationId: auth.admin.organizationId };
  if (status) query.status = status;

  const events = await StemPassEvent.find(query).sort({ startDateTime: 1 }).lean();
  return NextResponse.json({ events });
}

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "create" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const name = String(body.name || "").trim();
  const venue = String(body.venue || "").trim();
  const capacity = Number(body.capacity);
  const startDateTime = new Date(body.startDateTime);
  const endDateTime = new Date(body.endDateTime);

  if (!name || !venue || !capacity || Number.isNaN(startDateTime.valueOf()) || Number.isNaN(endDateTime.valueOf())) {
    return NextResponse.json({ error: "Name, venue, capacity, start, and end date are required" }, { status: 400 });
  }

  if (capacity < 1 || endDateTime <= startDateTime) {
    return NextResponse.json({ error: "Capacity and event dates are invalid" }, { status: 400 });
  }

  const event = await StemPassEvent.create({
    organizationId: auth.admin.organizationId,
    name,
    venue,
    capacity,
    description: body.description || "",
    tagContent: body.tagContent || {},
    startDateTime,
    endDateTime,
    checkInStartTime: body.checkInStartTime ? new Date(body.checkInStartTime) : startDateTime,
    checkInEndTime: body.checkInEndTime ? new Date(body.checkInEndTime) : endDateTime,
    status: body.status || "draft",
    registrationSettings: body.registrationSettings || {},
    qrSettings: body.qrSettings || {},
    branding: body.branding || {},
    createdBy: auth.admin.id,
    updatedBy: auth.admin.id,
  });

  return NextResponse.json({ event }, { status: 201 });
}
