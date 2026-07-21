import { Schema, models, model } from "mongoose";

const TagPriceSchema = new Schema(
  {
    tagProductId: { type: Schema.Types.ObjectId, ref: "TagProduct", required: true, index: true },
    currency: { type: String, required: true, uppercase: true, trim: true },
    unitAmount: { type: Number, required: true, min: 0 },
    effectiveFrom: { type: Date, required: true, index: true },
    effectiveTo: { type: Date, default: null },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

TagPriceSchema.index({ tagProductId: 1, currency: 1, effectiveFrom: -1 });
export default models.TagPrice || model("TagPrice", TagPriceSchema);
