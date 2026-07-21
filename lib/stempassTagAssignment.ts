import mongoose from "mongoose";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import TagAssignment from "@/app/api/model/tagAssignment.model";
import TagPrice from "@/app/api/model/tagPrice.model";
import UsageEvent from "@/app/api/model/usageEvent.model";
import OutboxJob from "@/app/api/model/outboxJob.model";

type AssignmentInput = {
  organizationId: string;
  adminId: string;
  eventId: string;
  attendeeId: string;
  tagId: string;
  idempotencyKey: string;
};

export class AssignmentError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export const assignTagWithMetering = async (input: AssignmentInput) => {
  if (!input.idempotencyKey || input.idempotencyKey.length > 200) {
    throw new AssignmentError("A valid Idempotency-Key header is required", 400);
  }

  const existing: any = await TagAssignment.findOne({
    organizationId: input.organizationId,
    idempotencyKey: input.idempotencyKey,
  }).lean();
  if (existing) return { assignment: existing, replayed: true };

  const session = await mongoose.startSession();
  let result: any;
  try {
    await session.withTransaction(async () => {
      const [event, attendee, tag]: any[] = await Promise.all([
        StemPassEvent.findOne({ _id: input.eventId, organizationId: input.organizationId }).session(session),
        StemPassAttendee.findOne({ _id: input.attendeeId, eventId: input.eventId, organizationId: input.organizationId }).session(session),
        StemPassTag.findOne({ _id: input.tagId, organizationId: input.organizationId }).session(session),
      ]);
      if (!event || !attendee || !tag) throw new AssignmentError("Event, attendee, or tag not found", 404);
      if (!tag.tagProductId) throw new AssignmentError("Tag does not have a billable product", 409);

      const now = new Date();
      const currency = String(event.currency || "USD").toUpperCase();
      const price: any = await TagPrice.findOne({
        tagProductId: tag.tagProductId,
        currency,
        isActive: true,
        effectiveFrom: { $lte: now },
        $or: [{ effectiveTo: null }, { effectiveTo: { $gt: now } }],
      }).sort({ effectiveFrom: -1 }).session(session);
      if (!price) throw new AssignmentError(`No active ${currency} price exists for this tag`, 409);

      const claimed: any = await StemPassTag.findOneAndUpdate(
        {
          _id: tag._id,
          organizationId: input.organizationId,
          $or: [{ status: "available" }, { attendeeId: attendee._id }],
        },
        { status: "assigned", eventId: event._id, attendeeId: attendee._id, syncStatus: "pending" },
        { new: true, session }
      );
      if (!claimed) throw new AssignmentError("Tag is already assigned", 409);

      if (attendee.tagId && attendee.tagId.toString() !== tag._id.toString()) {
        await StemPassTag.updateOne(
          { _id: attendee.tagId, organizationId: input.organizationId, attendeeId: attendee._id },
          { status: "available", eventId: null, attendeeId: null, syncStatus: "not_synced", lastPayload: null },
          { session }
        );
      }
      attendee.tagId = tag._id;
      attendee.tagCode = tag.code;
      await attendee.save({ session });

      const [assignment]: any[] = await TagAssignment.create([{
        organizationId: input.organizationId,
        eventId: event._id,
        tagId: tag._id,
        attendeeId: attendee._id,
        subjectType: "attendee",
        subjectId: attendee._id,
        idempotencyKey: input.idempotencyKey,
        assignedBy: input.adminId,
      }], { session });
      const usageKey = `tag-assignment:${assignment._id.toString()}`;
      await UsageEvent.create([{
        organizationId: input.organizationId,
        assignmentId: assignment._id,
        eventId: event._id,
        tagId: tag._id,
        tagProductId: tag.tagProductId,
        tagPriceId: price._id,
        unitAmount: price.unitAmount,
        currency: price.currency,
        idempotencyKey: usageKey,
      }], { session });
      await OutboxJob.create([{
        organizationId: input.organizationId,
        type: "tag.sync",
        aggregateId: assignment._id,
        payload: { tagId: tag._id.toString(), assignmentId: assignment._id.toString() },
        idempotencyKey: `tag-sync:${assignment._id.toString()}`,
      }], { session });
      result = { assignment: assignment.toObject(), attendee, tag: claimed, replayed: false };
    });
    return result;
  } catch (error: any) {
    if (error?.code === 11000) {
      const replay: any = await TagAssignment.findOne({ organizationId: input.organizationId, idempotencyKey: input.idempotencyKey }).lean();
      if (replay) return { assignment: replay, replayed: true };
    }
    throw error;
  } finally {
    await session.endSession();
  }
};
