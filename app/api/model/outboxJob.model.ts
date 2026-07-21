import { Schema, models, model } from "mongoose";

const OutboxJobSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    type: { type: String, enum: ["tag.sync", "usage.report", "email.send"], required: true, index: true },
    aggregateId: { type: Schema.Types.ObjectId, required: true, index: true },
    payload: { type: Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ["pending", "processing", "completed", "failed"], default: "pending", index: true },
    attempts: { type: Number, default: 0 },
    availableAt: { type: Date, default: Date.now, index: true },
    lockedAt: { type: Date, default: null },
    lastError: { type: String, default: "" },
    idempotencyKey: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

OutboxJobSchema.index({ status: 1, availableAt: 1 });
export default models.OutboxJob || model("OutboxJob", OutboxJobSchema);
