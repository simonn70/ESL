import { Schema, models, model } from "mongoose";

const AttendeeSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", required: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    team: { type: String, default: "", trim: true },
    role: { type: String, default: "guest" },
    status: {
      type: String,
      enum: ["registered", "pending", "cancelled", "checked_in", "no_show"],
      default: "registered",
    },
    qrTokenHash: { type: String, required: true, index: true },
    tagId: { type: Schema.Types.ObjectId, ref: "StemPassTag", default: null },
    tagCode: { type: String, default: "" },
    checkedInAt: { type: Date, default: null },
    checkedInBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

AttendeeSchema.index({ organizationId: 1, eventId: 1, email: 1 }, { unique: true });
AttendeeSchema.index({ organizationId: 1, eventId: 1, status: 1 });

const StemPassAttendee =
  models.StemPassAttendee || model("StemPassAttendee", AttendeeSchema);

export default StemPassAttendee;
