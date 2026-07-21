import { Schema, models, model } from "mongoose";

const ProviderDeviceSchema = new Schema({
  provider: { type: String, required: true, default: "minew", index: true },
  tagProductId: { type: Schema.Types.ObjectId, ref: "TagProduct", default: null, index: true },
  mappingStatus: { type: String, enum: ["unmapped", "confirmed"], default: "unmapped", index: true },
  mappedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
  mappedAt: { type: Date, default: null },
  externalId: { type: String, required: true },
  code: { type: String, required: true, uppercase: true, trim: true },
  storeId: { type: String, default: "" },
  status: { type: String, enum: ["online", "offline", "unknown"], default: "unknown", index: true },
  battery: { type: Number, default: null },
  screenSize: { type: String, default: "" },
  doubleSide: { type: String, default: "" },
  firmware: { type: String, default: "" },
  metadata: { type: Schema.Types.Mixed, default: {} },
  lastSeenAt: { type: Date, default: null },
}, { timestamps: true });
ProviderDeviceSchema.index({ provider: 1, externalId: 1 }, { unique: true });
export default models.ProviderDevice || model("ProviderDevice", ProviderDeviceSchema);
