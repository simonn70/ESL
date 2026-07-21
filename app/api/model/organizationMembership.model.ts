import { Schema, models, model } from "mongoose";

const OrganizationMembershipSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    role: {
      type: String,
      enum: ["owner", "admin", "event_manager", "check_in_operator", "billing_manager", "viewer"],
      default: "admin",
    },
    status: { type: String, enum: ["active", "invited", "suspended"], default: "active", index: true },
  },
  { timestamps: true }
);

OrganizationMembershipSchema.index({ organizationId: 1, adminId: 1 }, { unique: true });
export default models.OrganizationMembership || model("OrganizationMembership", OrganizationMembershipSchema);
