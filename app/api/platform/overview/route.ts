import { NextRequest, NextResponse } from "next/server";
import Organization from "@/app/api/model/organization.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import ProviderDevice from "@/app/api/model/providerDevice.model";
import UsageEvent from "@/app/api/model/usageEvent.model";
import OutboxJob from "@/app/api/model/outboxJob.model";
import TagAssignment from "@/app/api/model/tagAssignment.model";
import { verifyPlatformAdmin } from "@/lib/platformAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyPlatformAdmin(request);
  if (auth.error) return auth.error;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [organizations, activeOrganizations, events, liveEvents, devices, availableDevices, usage, pendingJobs, failedJobs, deliveredAssignments, recentOrganizations]: any[] = await Promise.all([
    Organization.countDocuments(), Organization.countDocuments({ status: "active" }), StemPassEvent.countDocuments(), StemPassEvent.countDocuments({ status: "live" }),
    ProviderDevice.countDocuments({ provider: "minew" }), ProviderDevice.countDocuments({ provider: "minew", status: "online" }),
    UsageEvent.aggregate([{ $match: { status: { $in: ["billable", "reported"] }, occurredAt: { $gte: monthStart } } }, { $group: { _id: "$currency", amount: { $sum: { $multiply: ["$quantity", "$unitAmount"] } }, quantity: { $sum: "$quantity" } } }]),
    OutboxJob.countDocuments({ status: { $in: ["pending", "processing"] } }), OutboxJob.countDocuments({ status: "failed" }), TagAssignment.countDocuments({ status: "delivered" }),
    Organization.find().sort({ createdAt: -1 }).limit(6).select("name slug status billingEmail currency createdAt").lean(),
  ]);
  return NextResponse.json({ metrics: { organizations, activeOrganizations, events, liveEvents, devices, availableDevices, usageAmount: usage[0]?.amount || 0, usageQuantity: usage[0]?.quantity || 0, usageCurrency: usage[0]?._id || "USD", pendingJobs, failedJobs, deliveredAssignments }, recentOrganizations });
}
