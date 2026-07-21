import { Schema, models, model } from "mongoose";

const EventSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    tagContent: {
      outline: {
        summary: { type: String, default: "" },
        programme: { type: String, default: "" },
        highlights: { type: String, default: "" },
        additionalNotes: { type: String, default: "" },
      },
      instructions: {
        arrival: { type: String, default: "" },
        checkIn: { type: String, default: "" },
        navigation: { type: String, default: "" },
        supportContact: { type: String, default: "" },
      },
      sponsorImages: {
        type: [String],
        default: [],
        validate: {
          validator: (images: string[]) => images.length <= 6,
          message: "An event can have no more than six sponsor images",
        },
      },
    },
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
    registrationSettings: { type: Schema.Types.Mixed, default: {} },
    qrSettings: { type: Schema.Types.Mixed, default: {} },
    branding: { type: Schema.Types.Mixed, default: {} },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true }
);

EventSchema.index({ organizationId: 1, status: 1, startDateTime: 1 });

const StemPassEvent = models.StemPassEvent || model("StemPassEvent", EventSchema);

export default StemPassEvent;
