import { Schema, models, model } from "mongoose";

const CheckInLogSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", default: null, index: true },
    attendeeId: { type: Schema.Types.ObjectId, ref: "StemPassAttendee", default: null },
    qrTokenHash: { type: String, default: "" },
    status: {
      type: String,
      enum: ["success", "duplicate", "invalid", "expired", "blocked"],
      required: true,
    },
    message: { type: String, required: true },
    checkedInBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    deviceInfo: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const StemPassCheckInLog =
  models.StemPassCheckInLog || model("StemPassCheckInLog", CheckInLogSchema);

export default StemPassCheckInLog;
