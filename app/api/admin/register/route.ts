import { NextResponse } from "next/server";

// Legacy shared-key provisioning is intentionally disabled. New organizations
// use /api/auth/signup and organization owners add members from their workspace.
export async function POST() {
  return NextResponse.json(
    { error: "Legacy admin registration is disabled. Use /api/auth/signup." },
    { status: 410 }
  );
}
