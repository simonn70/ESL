import { Schema, models, model } from "mongoose";

const SeatMapSchema = new Schema(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "StemPassEvent", required: true, index: true },
    name: { type: String, required: true },
    venue: { type: String, default: "" },
    sections: { type: [Schema.Types.Mixed], default: [] },
    totalSeats: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const StemPassSeatMap =
  models.StemPassSeatMap || model("StemPassSeatMap", SeatMapSchema);

export default StemPassSeatMap;
