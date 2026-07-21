import { NextRequest, NextResponse } from "next/server";
import ProviderDevice from "@/app/api/model/providerDevice.model";
import { verifyPlatformAdmin } from "@/lib/platformAuth";
import { fetchMinewTags, getMinewIntegration } from "@/lib/stempassTagSync";

export async function POST(request: NextRequest) {
  const auth = await verifyPlatformAdmin(request);
  if (auth.error) return auth.error;
  try {
    const integration = await getMinewIntegration();
    if (!integration.enabled) return NextResponse.json({ error: "Minew is disabled in the environment" }, { status: 409 });
    const remote = await fetchMinewTags(integration);
    const now = new Date();
    const devices = remote.items.filter((device: any) => device.mac);
    await Promise.all(devices.map((device: any) => ProviderDevice.findOneAndUpdate(
      { provider: "minew", externalId: String(device.mac).toLowerCase() },
      { $set: { provider: "minew", externalId: String(device.mac).toLowerCase(), code: String(device.mac).toUpperCase(), storeId: remote.storeId, status: String(device.isOnline) === "2" ? "online" : "offline", battery: device.battery ?? null, screenSize: String(device.screenSize || ""), doubleSide: String(device.doubleSide || ""), firmware: String(device.firmware || ""), metadata: { remark: device.remark || "", goodsId: device.goodsId || "" }, lastSeenAt: now }, $setOnInsert: { tagProductId: null, mappingStatus: "unmapped" } },
      { upsert: true, new: true }
    )));
    return NextResponse.json({ synchronized: devices.length, at: now });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Minew inventory sync failed" }, { status: 502 });
  }
}
