import { NextRequest, NextResponse } from "next/server";
import StemPassTag from "@/app/api/model/stempassTag.model";
import TagProduct from "@/app/api/model/tagProduct.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "tags", action: "view" });
  if (auth.error) return auth.error;
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  const tenantQuery = { organizationId: auth.admin.organizationId };
  const query = eventId
    ? {
        $and: [
          tenantQuery,
          { $or: [{ eventId }, { status: { $in: ["available", "offline"] } }] },
        ],
      }
    : tenantQuery;
  const tags = await StemPassTag.find(query)
    .populate("attendeeId", "firstName lastName email company role team")
    .populate("eventId", "name")
    .sort({ code: 1 })
    .lean();
  return NextResponse.json({ tags });
}

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "tags", action: "manage" });
  if (auth.error) return auth.error;
  const body = await request.json();
  const code = String(body.code || "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "Tag code is required" }, { status: 400 });
  try {
    const product: any = body.tagProductId
      ? await TagProduct.findOne({ _id: body.tagProductId, isActive: true })
      : await TagProduct.findOne({ sku: "MINEW-25-DOUBLE", isActive: true });
    if (!product) return NextResponse.json({ error: "No active tag product is configured" }, { status: 409 });
    const tag = await StemPassTag.create({
      organizationId: auth.admin.organizationId,
      tagProductId: product._id,
      code,
      label: String(body.label || "").trim(),
      externalId: String(body.externalId || "").trim(),
    });
    return NextResponse.json({ tag }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.code === 11000 ? "That tag code already exists" : "Could not create tag" }, { status: 409 });
  }
}
