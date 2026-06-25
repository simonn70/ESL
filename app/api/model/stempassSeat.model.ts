import { Schema, models, model } from "mongoose";

const SeatSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", required: true, index: true },
    seatMapId: { type: Schema.Types.ObjectId, ref: "StemPassSeatMap", required: true, index: true },
    section: { type: String, required: true },
    row: { type: String, required: true },
    number: { type: Number, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      enum: ["standard", "vip", "accessibility", "reserved"],
      default: "standard",
    },
    status: {
      type: String,
      enum: ["available", "assigned", "blocked"],
      default: "available",
    },
    layout: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      width: { type: Number, default: 56 },
      height: { type: Number, default: 48 },
      rotation: { type: Number, default: 0 },
    },
    notes: { type: String, default: "" },
    attendeeId: { type: Schema.Types.ObjectId, ref: "StemPassAttendee", default: null },
  },
  { timestamps: true }
);

SeatSchema.index({ eventId: 1, label: 1 }, { unique: true });
SeatSchema.index(
  { eventId: 1, attendeeId: 1 },
  { unique: true, partialFilterExpression: { attendeeId: { $type: "objectId" } } }
);

const StemPassSeat = models.StemPassSeat || model("StemPassSeat", SeatSchema);

export default StemPassSeat;
