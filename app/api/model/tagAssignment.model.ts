import { Schema, models, model } from "mongoose";

const TagAssignmentSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", required: true, index: true },
    tagId: { type: Schema.Types.ObjectId, ref: "StemPassTag", required: true, index: true },
    attendeeId: { type: Schema.Types.ObjectId, ref: "StemPassAttendee", default: null, index: true },
    subjectType: { type: String, enum: ["attendee", "event"], required: true },
    subjectId: { type: Schema.Types.ObjectId, required: true },
    status: { type: String, enum: ["pending", "delivered", "failed", "released"], default: "pending", index: true },
    idempotencyKey: { type: String, required: true, unique: true },
    assignedBy: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
    deliveredAt: { type: Date, default: null },
    releasedAt: { type: Date, default: null },
    failureReason: { type: String, default: "" },
  },
  { timestamps: true }
);

TagAssignmentSchema.index(
  { organizationId: 1, tagId: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ["pending", "delivered"] } } }
);
export default models.TagAssignment || model("TagAssignment", TagAssignmentSchema);
