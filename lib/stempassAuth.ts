import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import Admin from "@/app/api/model/admin.model";
import { connectToDB } from "@/lib/connect";
import { hasStemPassPermission, stempassPermissions } from "@/lib/stempassPermissions";

type AdminJwt = {
  adminId: string;
  email: string;
  role: string;
  permissions?: typeof stempassPermissions;
};

export const verifyStemPassAdmin = async (
  request: NextRequest,
  permission?: { area: keyof typeof stempassPermissions; action: string }
) => {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return {
      error: NextResponse.json({ error: "Authorization token required" }, { status: 401 }),
    };
  }

  try {
    await connectToDB();
    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as AdminJwt;
    const admin = await Admin.findById(decoded.adminId).select("-password");

    if (!admin || !admin.isActive) {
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
