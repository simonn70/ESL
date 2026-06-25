import { NextRequest, NextResponse } from "next/server";
import StemPassSettings from "@/app/api/model/stempassSettings.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

const getSettings = async () => {
  let settings = await StemPassSettings.findOne();
  if (!settings) settings = await StemPassSettings.create({});
  return settings;
};

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "settings", action: "view" });
  if (auth.error) return auth.error;

  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "settings", action: "edit" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const settings = await getSettings();
  const allowed = [
    "venueDefaults",
    "notificationRules",
    "qrExpiry",
    "checkInPolicies",
    "seatAssignmentMode",
    "branding",
    "integrations",
  ];

  allowed.forEach((key) => {
    if (body[key] !== undefined) settings[key] = body[key];
  });

  await settings.save();
  return NextResponse.json({ settings });
}
