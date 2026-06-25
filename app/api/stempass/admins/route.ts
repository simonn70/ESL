import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import Admin from "@/app/api/model/admin.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";
import { stempassPermissions } from "@/lib/stempassPermissions";

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "admins", action: "manage" });
  if (auth.error) return auth.error;

  const admins = await Admin.find().select("-password").sort({ createdAt: -1 }).lean();
  return NextResponse.json({ admins });
}

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "admins", action: "manage" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").toLowerCase().trim();
  const password = String(body.password || "");
  const role = body.role === "super_admin" ? "super_admin" : "admin";

  if (!name || !email || password.length < 8) {
    return NextResponse.json({ error: "Name, email, and a password of at least 8 characters are required" }, { status: 400 });
  }

  const existing = await Admin.findOne({ email });
  if (existing) {
    return NextResponse.json({ error: "An admin with this email already exists" }, { status: 409 });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const admin = await Admin.create({
    name,
    email,
    password: hashedPassword,
    role,
    permissions: body.permissions || stempassPermissions,
  });

  const { password: _omit, ...safe } = admin.toObject();
  return NextResponse.json({ admin: safe }, { status: 201 });
}
