import { NextRequest, NextResponse } from "next/server";
import StemPassSeat from "@/app/api/model/stempassSeat.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "seats", action: "manage" });
  if (auth.error) return auth.error;

  const { seatId } = await request.json();
  const seat = await StemPassSeat.findOneAndUpdate(
    { _id: seatId, status: { $ne: "assigned" } },
    { status: "blocked", attendeeId: null },
    { new: true }
  );

  if (!seat) return NextResponse.json({ error: "Only unassigned seats can be blocked" }, { status: 409 });
  return NextResponse.json({ seat });
}
