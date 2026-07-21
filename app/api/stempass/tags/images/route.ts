import { NextRequest, NextResponse } from "next/server";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { uploadMinewImage } from "@/lib/stempassTagSync";

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "tags", action: "manage" });
  if (auth.error) return auth.error;

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Select a valid image file" }, { status: 400 });
    }
    if (file.size > 5_000_000) {
      return NextResponse.json({ error: "Image files must be 5 MB or smaller" }, { status: 400 });
    }
    return NextResponse.json(await uploadMinewImage(file, auth.admin.organizationId));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not upload image to Minew" },
      { status: 502 }
    );
  }
}
