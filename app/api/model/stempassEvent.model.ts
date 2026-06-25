import { Schema, models, model } from "mongoose";

const EventSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    venue: { type: String, required: true, trim: true },
    startDateTime: { type: Date, required: true },
    endDateTime: { type: Date, required: true },
    capacity: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["draft", "scheduled", "live", "closed", "archived"],
      default: "draft",
    },
    checkInStartTime: { type: Date, default: null },
    checkInEndTime: { type: Date, default: null },
    seatMapId: { type: Schema.Types.ObjectId, ref: "StemPassSeatMap", default: null },
    registrationSettings: { type: Schema.Types.Mixed, default: {} },
    qrSettings: { type: Schema.Types.Mixed, default: {} },
    branding: { type: Schema.Types.Mixed, default: {} },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true }
);

EventSchema.index({ status: 1, startDateTime: 1 });

const StemPassEvent = models.StemPassEvent || model("StemPassEvent", EventSchema);

export default StemPassEvent;
