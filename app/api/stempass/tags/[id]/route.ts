import { NextRequest, NextResponse } from "next/server";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import TagAssignment from "@/app/api/model/tagAssignment.model";
import UsageEvent from "@/app/api/model/usageEvent.model";
import OutboxJob from "@/app/api/model/outboxJob.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "tags", action: "manage" });
  if (auth.error) return auth.error;
  const body = await request.json();
  const allowed = ["label", "externalId", "status"];
  const updates: Record<string, unknown> = {};
  allowed.forEach((key) => { if (body[key] !== undefined) updates[key] = body[key]; });
  const tag = await StemPassTag.findOneAndUpdate({ _id: params.id, organizationId: auth.admin.organizationId }, updates, { new: true, runValidators: true });
  if (!tag) return NextResponse.json({ error: "Tag not found" }, { status: 404 });
  const assignment: any = await TagAssignment.findOne({
    organizationId: auth.admin.organizationId,
    tagId: tag._id,
    status: { $in: ["pending", "delivered"] },
  }).sort({ createdAt: -1 });
  if (assignment) {
    const wasPending = assignment.status === "pending";
    assignment.status = "released";
    assignment.releasedAt = new Date();
    await assignment.save();
    if (wasPending) {
      await UsageEvent.updateOne({ assignmentId: assignment._id, status: "pending" }, { status: "credited" });
      await OutboxJob.updateOne({ aggregateId: assignment._id, status: "pending" }, { status: "failed", lastError: "Assignment released before delivery" });
    }
  }
  return NextResponse.json({ tag });
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "tags", action: "assign" });
  if (auth.error) return auth.error;
  const tag: any = await StemPassTag.findOne({ _id: params.id, organizationId: auth.admin.organizationId });
  if (!tag) return NextResponse.json({ error: "Tag not found" }, { status: 404 });
  if (tag.attendeeId) await StemPassAttendee.findOneAndUpdate({ _id: tag.attendeeId, organizationId: auth.admin.organizationId }, { tagId: null, tagCode: "" });
  tag.status = "available";
  tag.eventId = null;
  tag.attendeeId = null;
  tag.syncStatus = "not_synced";
  tag.lastPayload = null;
  await tag.save();
  return NextResponse.json({ tag });
}
