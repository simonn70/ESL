import { Schema, models, model } from "mongoose";
import { stempassPermissions } from "@/lib/stempassPermissions";

const AdminSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", default: null, index: true },
    role: {
      type: String,
      enum: ["super_admin", "admin"],
      default: "admin",
    },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date, default: null },
    permissions: { type: Schema.Types.Mixed, default: () => stempassPermissions },
  },
  { timestamps: true }
);

const Admin = models.Admin || model("Admin", AdminSchema);

export default Admin;
