import OutboxJob from "@/app/api/model/outboxJob.model";
import TagAssignment from "@/app/api/model/tagAssignment.model";
import UsageEvent from "@/app/api/model/usageEvent.model";
import { syncTag } from "@/lib/stempassTagSync";

const retryDelayMs = (attempts: number) => Math.min(60 * 60 * 1000, 15_000 * 2 ** attempts);

export const processNextOutboxJob = async () => {
  const now = new Date();
  const job: any = await OutboxJob.findOneAndUpdate(
    { status: "pending", availableAt: { $lte: now } },
    { status: "processing", lockedAt: now, $inc: { attempts: 1 } },
    { new: true, sort: { availableAt: 1 } }
  );
  if (!job) return null;

  try {
    if (job.type === "tag.sync") {
      const result = await syncTag(String(job.payload.tagId), String(job.organizationId));
      if (!result.delivered) throw new Error(result.tag?.lastSyncError || "Tag provider did not confirm delivery");
      const deliveredAt = new Date();
      await Promise.all([
        TagAssignment.updateOne(
          { _id: job.aggregateId, organizationId: job.organizationId, status: "pending" },
          { status: "delivered", deliveredAt, failureReason: "" }
        ),
        UsageEvent.updateOne(
          { assignmentId: job.aggregateId, organizationId: job.organizationId, status: "pending" },
          { status: "billable", billableAt: deliveredAt }
        ),
      ]);
    }
    job.status = "completed";
    job.lastError = "";
  } catch (error) {
    job.lastError = error instanceof Error ? error.message : "Job failed";
    if (job.attempts >= 8) {
      job.status = "failed";
      await TagAssignment.updateOne(
        { _id: job.aggregateId, organizationId: job.organizationId, status: "pending" },
        { status: "failed", failureReason: job.lastError }
      );
    } else {
      job.status = "pending";
      job.availableAt = new Date(Date.now() + retryDelayMs(job.attempts));
    }
  }
  job.lockedAt = null;
  await job.save();
  return job;
};

export const processOutboxBatch = async (limit = 10) => {
  const jobs = [];
  for (let index = 0; index < limit; index += 1) {
    const job = await processNextOutboxJob();
    if (!job) break;
    jobs.push(job);
  }
  return jobs;
};
