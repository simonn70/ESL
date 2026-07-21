import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import Admin from "@/app/api/model/admin.model";
import OrganizationMembership from "@/app/api/model/organizationMembership.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "admins", action: "manage" });
  if (auth.error) return auth.error;
  const membership = await OrganizationMembership.findOne({ organizationId: auth.admin.organizationId, adminId: params.id });
  if (!membership) return NextResponse.json({ error: "Admin not found" }, { status: 404 });

  const body = await request.json();
  const updates: Record<string, unknown> = {};

  if (typeof body.name === "string") updates.name = body.name.trim();
  if (body.role === "admin") updates.role = body.role;
  if (body.permissions && typeof body.permissions === "object") updates.permissions = body.permissions;

  if (typeof body.isActive === "boolean") {
    // Don't let an admin deactivate their own account and lock themselves out.
    if (params.id === auth.admin.id && body.isActive === false) {
      return NextResponse.json({ error: "You cannot deactivate your own account" }, { status: 400 });
    }
    updates.isActive = body.isActive;
  }

  if (body.password) {
    if (String(body.password).length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }
    updates.password = await bcrypt.hash(String(body.password), 12);
  }

  if (body.membershipRole) membership.role = body.membershipRole;
  await membership.save();
  const admin = await Admin.findOneAndUpdate({ _id: params.id, organizationId: auth.admin.organizationId }, updates, { new: true, runValidators: true }).select("-password");
  if (!admin) return NextResponse.json({ error: "Admin not found" }, { status: 404 });

  return NextResponse.json({ admin });
}
