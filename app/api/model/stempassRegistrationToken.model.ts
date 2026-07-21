import { Schema, models, model } from "mongoose";

const RegistrationTokenSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", required: true, index: true },
    attendeeId: { type: Schema.Types.ObjectId, ref: "StemPassAttendee", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, default: null },
    isRevoked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const StemPassRegistrationToken =
  models.StemPassRegistrationToken ||
  model("StemPassRegistrationToken", RegistrationTokenSchema);

export default StemPassRegistrationToken;
