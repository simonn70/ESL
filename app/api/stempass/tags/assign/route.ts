import { NextRequest, NextResponse } from "next/server";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { assignTagWithMetering, AssignmentError } from "@/lib/stempassTagAssignment";

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "tags", action: "assign" });
  if (auth.error) return auth.error;
  try {
    const { tagId, attendeeId, eventId } = await request.json();
    if (!tagId || !attendeeId || !eventId) {
      return NextResponse.json({ error: "tagId, attendeeId and eventId are required" }, { status: 400 });
    }
    const result = await assignTagWithMetering({
      organizationId: auth.admin.organizationId,
      adminId: auth.admin.id,
      tagId,
      attendeeId,
      eventId,
      idempotencyKey: request.headers.get("idempotency-key") || "",
    });
    return NextResponse.json({ ...result, delivered: false }, { status: result.replayed ? 200 : 202 });
  } catch (error) {
    const status = error instanceof AssignmentError ? error.status : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not assign tag" },
      { status }
    );
  }
}
