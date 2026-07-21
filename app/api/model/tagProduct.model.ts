import { Schema, models, model } from "mongoose";

const TagProductSchema = new Schema(
  {
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    images: { type: [String], default: [] },
    provider: { type: String, default: "minew", trim: true },
    attributes: { type: Schema.Types.Mixed, default: {} },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default models.TagProduct || model("TagProduct", TagProductSchema);
