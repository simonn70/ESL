import { Schema, models, model } from "mongoose";

const AttendeeSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", required: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    role: { type: String, default: "guest" },
    status: {
      type: String,
      enum: ["registered", "pending", "cancelled", "checked_in", "no_show"],
      default: "registered",
    },
    qrTokenHash: { type: String, required: true, index: true },
    seatId: { type: Schema.Types.ObjectId, ref: "StemPassSeat", default: null },
    seatLabel: { type: String, default: "" },
    checkedInAt: { type: Date, default: null },
    checkedInBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

AttendeeSchema.index({ eventId: 1, email: 1 }, { unique: true });
AttendeeSchema.index({ eventId: 1, status: 1 });

const StemPassAttendee =
  models.StemPassAttendee || model("StemPassAttendee", AttendeeSchema);

export default StemPassAttendee;
