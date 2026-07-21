import { Schema, models, model } from "mongoose";

const TagSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    tagProductId: { type: Schema.Types.ObjectId, ref: "TagProduct", required: true, index: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    label: { type: String, default: "", trim: true },
    externalId: { type: String, default: "", trim: true },
    providerDataId: { type: String, default: "", trim: true },
    providerMetadata: { type: Schema.Types.Mixed, default: {} },
    displayMode: { type: String, enum: ["attendee", "event"], default: "attendee" },
    status: { type: String, enum: ["available", "assigned", "offline", "maintenance"], default: "available", index: true },
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", default: null, index: true },
    attendeeId: { type: Schema.Types.ObjectId, ref: "StemPassAttendee", default: null, index: true },
    syncStatus: { type: String, enum: ["not_synced", "pending", "synced", "failed"], default: "not_synced" },
    lastSyncedAt: { type: Date, default: null },
    lastSyncError: { type: String, default: "" },
    lastPayload: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

TagSchema.index({ organizationId: 1, code: 1 }, { unique: true });
TagSchema.index({ organizationId: 1, attendeeId: 1 }, { unique: true, partialFilterExpression: { attendeeId: { $type: "objectId" } } });

const StemPassTag = models.StemPassTag || model("StemPassTag", TagSchema);
export default StemPassTag;
