import { NextRequest, NextResponse } from "next/server";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { syncTag } from "@/lib/stempassTagSync";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "tags", action: "sync" });
  if (auth.error) return auth.error;
  try {
    const result = await syncTag(params.id, auth.admin.organizationId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not sync tag" }, { status: 400 });
  }
}
