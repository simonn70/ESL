import { NextRequest, NextResponse } from "next/server";
import StemPassTag from "@/app/api/model/stempassTag.model";
import OutboxJob from "@/app/api/model/outboxJob.model";
import TagAssignment from "@/app/api/model/tagAssignment.model";
import ProviderDevice from "@/app/api/model/providerDevice.model";
import { verifyPlatformAdmin } from "@/lib/platformAuth";
import { getMinewIntegration } from "@/lib/stempassTagSync";

export async function GET(request: NextRequest) {
  const auth = await verifyPlatformAdmin(request);
  if (auth.error) return auth.error;
  const integration = await getMinewIntegration();
  const [totalTags, onlineTags, offlineTags, syncedTags, failedTags, pendingJobs, failedJobs, deliveredAssignments, latestSync]: any[] = await Promise.all([
    ProviderDevice.countDocuments({ provider: "minew" }),
    ProviderDevice.countDocuments({ provider: "minew", status: "online" }),
    ProviderDevice.countDocuments({ provider: "minew", status: "offline" }),
    StemPassTag.countDocuments({ syncStatus: "synced" }),
    StemPassTag.countDocuments({ syncStatus: "failed" }),
    OutboxJob.countDocuments({ type: "tag.sync", status: { $in: ["pending", "processing"] } }),
    OutboxJob.countDocuments({ type: "tag.sync", status: "failed" }),
    TagAssignment.countDocuments({ status: "delivered" }),
    StemPassTag.findOne({ lastSyncedAt: { $ne: null } }).sort({ lastSyncedAt: -1 }).select("lastSyncedAt").lean(),
  ]);
  const required = {
    baseUrl: Boolean(integration.baseUrl), username: Boolean(integration.username), password: Boolean(integration.password),
    storeId: Boolean(integration.storeId), template25A: Boolean(integration.templateMapA?.["25"] || integration.templateIdA),
  };
  return NextResponse.json({
    provider: "Minew ESL Cloud",
    status: integration.enabled && Object.values(required).every(Boolean) ? "configured" : "incomplete",
    enabled: integration.enabled,
    configuration: required,
    metrics: { totalTags, onlineTags, offlineTags, syncedTags, failedTags, pendingJobs, failedJobs, deliveredAssignments, lastSuccessfulSync: latestSync?.lastSyncedAt || null },
  });
}
