import { Schema, models, model } from "mongoose";

const NotificationSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", default: null, index: true },
    attendeeId: { type: Schema.Types.ObjectId, ref: "StemPassAttendee", default: null },
    type: { type: String, required: true },
    channel: {
      type: String,
      enum: ["in_app", "email", "sms", "whatsapp"],
      default: "in_app",
    },
    status: { type: String, default: "pending" },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

const StemPassNotification =
  models.StemPassNotification || model("StemPassNotification", NotificationSchema);

export default StemPassNotification;
