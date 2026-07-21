import { NextRequest, NextResponse } from "next/server";
import Admin from "@/app/api/model/admin.model";
import AdminSession from "@/app/api/model/adminSession.model";
import OrganizationMembership from "@/app/api/model/organizationMembership.model";
import { connectToDB } from "@/lib/connect";
import { hasStemPassPermission, stempassPermissions } from "@/lib/stempassPermissions";
import { hashSessionToken, SESSION_COOKIE } from "@/lib/stempassSessions";

export const verifyStemPassAdmin = async (
  request: NextRequest,
  permission?: { area: keyof typeof stempassPermissions; action: string }
) => {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return {
      error: NextResponse.json({ error: "Authorization token required" }, { status: 401 }),
    };
  }

  try {
    await connectToDB();
    const session: any = await AdminSession.findOne({
      tokenHash: hashSessionToken(token),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).lean();
    if (!session) {
      return { error: NextResponse.json({ error: "Invalid or expired session" }, { status: 401 }) };
    }
    const [admin, membership]: any[] = await Promise.all([
      Admin.findById(session.adminId).select("-password").lean(),
      OrganizationMembership.findOne({
        organizationId: session.organizationId,
        adminId: session.adminId,
        status: "active",
      }).lean(),
    ]);

    if (!admin || !admin.isActive || !membership) {
      return { error: NextResponse.json({ error: "Admin not found or inactive" }, { status: 401 }) };
    }

    const permissions = admin.permissions || stempassPermissions;
    const authorized =
      admin.role === "super_admin" ||
      !permission ||
      hasStemPassPermission(permissions, permission.area, permission.action);

    if (!authorized) {
      return { error: NextResponse.json({ error: "Insufficient permissions" }, { status: 403 }) };
    }

    return {
      admin: {
        id: admin._id.toString(),
        organizationId: session.organizationId.toString(),
        membershipRole: membership.role,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions,
      },
    };
  } catch (error) {
    return { error: NextResponse.json({ error: "Invalid or expired token" }, { status: 401 }) };
  }
};
