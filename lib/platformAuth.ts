import { NextRequest, NextResponse } from "next/server";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export const verifyPlatformAdmin = async (request: NextRequest) => {
  const auth = await verifyStemPassAdmin(request);
  if (auth.error) return auth;
  if (auth.admin.role !== "super_admin") {
    return { error: NextResponse.json({ error: "Platform administrator access required" }, { status: 403 }) };
  }
  return auth;
};
