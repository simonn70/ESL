import { NextRequest, NextResponse } from "next/server";
import StemPassSettings from "@/app/api/model/stempassSettings.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

const getSettings = async (organizationId: string) => {
  let settings = await StemPassSettings.findOne({ organizationId });
  if (!settings) settings = await StemPassSettings.create({ organizationId });
  return settings;
};

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "settings", action: "view" });
  if (auth.error) return auth.error;

  const settings: any = await getSettings(auth.admin.organizationId);
  const safe = settings.toObject();
  delete safe.tagIntegration;
  delete safe.integrations;
  return NextResponse.json({ settings: safe });
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "settings", action: "edit" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const settings = await getSettings(auth.admin.organizationId);
  const allowed = [
    "venueDefaults",
    "notificationRules",
    "qrExpiry",
    "checkInPolicies",
    "branding",
  ];

  allowed.forEach((key) => {
    if (body[key] === undefined) return;
    settings[key] = body[key];
  });

  await settings.save();
  return NextResponse.json({ settings });
}
