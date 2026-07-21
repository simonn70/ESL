import { Schema, models, model } from "mongoose";

const SettingsSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, unique: true },
    venueDefaults: {
      venueName: { type: String, default: "" },
      defaultCapacity: { type: Number, default: 100 },
    },
    notificationRules: {
      inAppAlerts: { type: Boolean, default: true },
      emailPasses: { type: Boolean, default: false },
      duplicateScanAlerts: { type: Boolean, default: true },
    },
    qrExpiry: {
      enabled: { type: Boolean, default: false },
      hours: { type: Number, default: 72 },
    },
    checkInPolicies: {
      allowScheduledCheckIn: { type: Boolean, default: true },
      earlyCheckInMinutes: { type: Number, default: 120 },
      lateCheckInMinutes: { type: Number, default: 240 },
    },
    tagIntegration: {
      baseUrl: { type: String, default: "https://cloud.minewesl.com/apis" },
      username: { type: String, default: "" },
      password: { type: String, default: "" },
      storeId: { type: String, default: "" },
      templateIdA: { type: String, default: "" },
      templateIdB: { type: String, default: "" },
      enabled: { type: Boolean, default: false },
    },
    branding: {
      brandName: { type: String, default: "StemPass" },
      primaryColor: { type: String, default: "#6f5df6" },
    },
    integrations: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const StemPassSettings =
  models.StemPassSettings || model("StemPassSettings", SettingsSchema);

export default StemPassSettings;
