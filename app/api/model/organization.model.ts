import { Schema, models, model } from "mongoose";

const OrganizationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true, unique: true },
    status: { type: String, enum: ["active", "suspended", "closed"], default: "active", index: true },
    billingEmail: { type: String, default: "", lowercase: true, trim: true },
    currency: { type: String, default: "USD", uppercase: true, trim: true },
  },
  { timestamps: true }
);

export default models.Organization || model("Organization", OrganizationSchema);
