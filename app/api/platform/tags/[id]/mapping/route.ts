import { NextRequest, NextResponse } from "next/server";
import ProviderDevice from "@/app/api/model/providerDevice.model";
import TagProduct from "@/app/api/model/tagProduct.model";
import { verifyPlatformAdmin } from "@/lib/platformAuth";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyPlatformAdmin(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const tagProductId = String(body.tagProductId || "").trim();
  const device = await ProviderDevice.findById(params.id);
  if (!device) return NextResponse.json({ error: "Device not found" }, { status: 404 });

  if (!tagProductId) {
    device.tagProductId = null;
    device.mappingStatus = "unmapped";
    device.mappedBy = null;
    device.mappedAt = null;
    await device.save();
    return NextResponse.json({ device });
  }

  const product = await TagProduct.findOne({ _id: tagProductId, isActive: true }).select("name sku");
  if (!product) return NextResponse.json({ error: "Catalog product not found or unpublished" }, { status: 404 });

  device.tagProductId = product._id;
  device.mappingStatus = "confirmed";
  device.mappedBy = auth.admin.id;
  device.mappedAt = new Date();
  await device.save();
  return NextResponse.json({ device, product });
}
