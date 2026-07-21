import { NextRequest, NextResponse } from "next/server";
import ProviderDevice from "@/app/api/model/providerDevice.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import Organization from "@/app/api/model/organization.model";
import TagProduct from "@/app/api/model/tagProduct.model";
import { verifyPlatformAdmin } from "@/lib/platformAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyPlatformAdmin(request);
  if (auth.error) return auth.error;
  const devices: any[] = await ProviderDevice.find({ provider: "minew" }).sort({ status: 1, code: 1 }).lean();
  const products: any[] = await TagProduct.find({ isActive: true }).select("name sku images attributes").sort({ name: 1 }).lean();
  const productMap = new Map(products.map((product) => [String(product._id), product]));
  const codes = devices.map((device) => device.code);
  const allocations: any[] = await StemPassTag.find({ code: { $in: codes } }).select("code organizationId status eventId attendeeId lastSyncedAt syncStatus").lean();
  const organizationIds = Array.from(new Set(allocations.map((tag) => String(tag.organizationId))));
  const organizations: any[] = await Organization.find({ _id: { $in: organizationIds } }).select("name").lean();
  const organizationMap = new Map(organizations.map((organization) => [String(organization._id), organization.name]));
  const allocationMap = new Map(allocations.map((tag) => [tag.code, tag]));
  return NextResponse.json({ devices: devices.map((device) => {
    const allocation: any = allocationMap.get(device.code);
    const product: any = device.tagProductId ? productMap.get(String(device.tagProductId)) : null;
    return { ...device, tagProductId: product?._id || null, productName: product?.name || null, allocated: Boolean(allocation), organizationId: allocation?.organizationId || null, organizationName: allocation ? organizationMap.get(String(allocation.organizationId)) || "Unknown organization" : null, assignmentStatus: allocation?.status || null, syncStatus: allocation?.syncStatus || null, lastSyncedAt: allocation?.lastSyncedAt || null };
  }), products });
}
