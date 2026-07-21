import { NextRequest, NextResponse } from "next/server";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request);
  if (auth.error) return auth.error;
  return NextResponse.json({ admin: auth.admin });
}
