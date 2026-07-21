import { Schema, models, model } from "mongoose";

const UsageEventSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    assignmentId: { type: Schema.Types.ObjectId, ref: "TagAssignment", required: true, index: true },
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", required: true, index: true },
    tagId: { type: Schema.Types.ObjectId, ref: "StemPassTag", required: true },
    tagProductId: { type: Schema.Types.ObjectId, ref: "TagProduct", required: true },
    tagPriceId: { type: Schema.Types.ObjectId, ref: "TagPrice", required: true },
    quantity: { type: Number, default: 1, min: 1 },
    unitAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true },
    status: { type: String, enum: ["pending", "billable", "reported", "credited"], default: "pending", index: true },
    idempotencyKey: { type: String, required: true, unique: true },
    occurredAt: { type: Date, default: Date.now },
    billableAt: { type: Date, default: null },
  },
  { timestamps: true }
);

UsageEventSchema.index({ organizationId: 1, status: 1, occurredAt: 1 });
export default models.UsageEvent || model("UsageEvent", UsageEventSchema);
