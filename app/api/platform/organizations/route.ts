import { NextRequest, NextResponse } from "next/server";
import Organization from "@/app/api/model/organization.model";
import OrganizationMembership from "@/app/api/model/organizationMembership.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import UsageEvent from "@/app/api/model/usageEvent.model";
import { verifyPlatformAdmin } from "@/lib/platformAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyPlatformAdmin(request);
  if (auth.error) return auth.error;
  const organizations: any[] = await Organization.find().sort({ createdAt: -1 }).lean();
  const ids = organizations.map((organization) => organization._id);
  const [members, events, tags, usage]: any[] = await Promise.all([
    OrganizationMembership.aggregate([{ $match: { organizationId: { $in: ids }, status: "active" } }, { $group: { _id: "$organizationId", count: { $sum: 1 } } }]),
    StemPassEvent.aggregate([{ $match: { organizationId: { $in: ids } } }, { $group: { _id: "$organizationId", count: { $sum: 1 }, live: { $sum: { $cond: [{ $eq: ["$status", "live"] }, 1, 0] } } } }]),
    StemPassTag.aggregate([{ $match: { organizationId: { $in: ids } } }, { $group: { _id: "$organizationId", count: { $sum: 1 } } }]),
    UsageEvent.aggregate([{ $match: { organizationId: { $in: ids }, status: { $in: ["billable", "reported"] } } }, { $group: { _id: "$organizationId", amount: { $sum: { $multiply: ["$quantity", "$unitAmount"] } }, quantity: { $sum: "$quantity" }, currency: { $first: "$currency" } } }]),
  ]);
  const map = (rows: any[]) => new Map(rows.map((row) => [String(row._id), row]));
  const memberMap=map(members), eventMap=map(events), tagMap=map(tags), usageMap=map(usage);
  return NextResponse.json({ organizations: organizations.map((organization) => ({ ...organization, members: memberMap.get(String(organization._id))?.count || 0, events: eventMap.get(String(organization._id))?.count || 0, liveEvents: eventMap.get(String(organization._id))?.live || 0, tags: tagMap.get(String(organization._id))?.count || 0, usageAmount: usageMap.get(String(organization._id))?.amount || 0, usageQuantity: usageMap.get(String(organization._id))?.quantity || 0, usageCurrency: usageMap.get(String(organization._id))?.currency || organization.currency || "USD" })) });
}
