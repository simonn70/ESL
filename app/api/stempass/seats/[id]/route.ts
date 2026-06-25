import { NextRequest, NextResponse } from "next/server";
import StemPassSeat from "@/app/api/model/stempassSeat.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "seats", action: "manage" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const updates: Record<string, unknown> = {};
  ["section", "row", "number", "label", "type", "status", "notes"].forEach((key) => {
    if (body[key] !== undefined) updates[key] = body[key];
  });
  if (body.layout) {
    updates.layout = {
      x: Number(body.layout.x ?? 0),
      y: Number(body.layout.y ?? 0),
      width: Number(body.layout.width ?? 56),
      height: Number(body.layout.height ?? 48),
      rotation: Number(body.layout.rotation ?? 0),
    };
  }

  const seat = await StemPassSeat.findByIdAndUpdate(params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!seat) return NextResponse.json({ error: "Seat not found" }, { status: 404 });
  return NextResponse.json({ seat });
}
