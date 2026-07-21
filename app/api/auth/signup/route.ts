import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "@/app/api/model/admin.model";
import Organization from "@/app/api/model/organization.model";
import OrganizationMembership from "@/app/api/model/organizationMembership.model";
import StemPassSettings from "@/app/api/model/stempassSettings.model";
import { connectToDB } from "@/lib/connect";
import { stempassPermissions } from "@/lib/stempassPermissions";
import { createAdminSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/stempassSessions";

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function POST(request: NextRequest) {
  await connectToDB();
  const body = await request.json();
  const name = String(body.name || "").trim();
  const organizationName = String(body.organizationName || "").trim();
  const email = String(body.email || "").toLowerCase().trim();
  const password = String(body.password || "");
  const baseSlug = slugify(String(body.organizationSlug || organizationName));
  if (!name || !organizationName || !baseSlug || !/^\S+@\S+\.\S+$/.test(email) || password.length < 10) {
    return NextResponse.json({ error: "Name, organization, valid email, and a password of at least 10 characters are required" }, { status: 400 });
  }
  if (await Admin.exists({ email })) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

  const dbSession = await mongoose.startSession();
  let admin: any;
  let organization: any;
  try {
    await dbSession.withTransaction(async () => {
      [organization] = await Organization.create([{
        name: organizationName,
        slug: baseSlug,
        billingEmail: email,
        currency: String(body.currency || "USD").toUpperCase(),
      }], { session: dbSession });
      [admin] = await Admin.create([{
        name,
        email,
        password: await bcrypt.hash(password, 12),
        role: "admin",
        organizationId: organization._id,
        permissions: stempassPermissions,
      }], { session: dbSession });
      await OrganizationMembership.create([{
        organizationId: organization._id,
        adminId: admin._id,
        role: "owner",
        status: "active",
      }], { session: dbSession });
      await StemPassSettings.create([{ organizationId: organization._id }], { session: dbSession });
    });
  } catch (error: any) {
    const duplicate = error?.code === 11000;
    return NextResponse.json({ error: duplicate ? "Email or organization URL is already registered" : "Could not create account" }, { status: duplicate ? 409 : 500 });
  } finally {
    await dbSession.endSession();
  }
  const token = await createAdminSession(admin._id.toString(), organization._id.toString());
  const response = NextResponse.json({
    organization: { id: organization._id, name: organization.name, slug: organization.slug },
    admin: { id: admin._id, name: admin.name, email: admin.email, organizationId: organization._id, membershipRole: "owner", permissions: admin.permissions },
    token: "cookie-session",
  }, { status: 201 });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return response;
}
