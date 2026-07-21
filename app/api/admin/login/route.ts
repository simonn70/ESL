import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import Admin from "@/app/api/model/admin.model";
import OrganizationMembership from "@/app/api/model/organizationMembership.model";
import { connectToDB } from "@/lib/connect";
import { stempassPermissions } from "@/lib/stempassPermissions";
import { createAdminSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/stempassSessions";

export async function POST(request: NextRequest) {
  try {
    await connectToDB();
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find admin by email
    const admin = await Admin.findOne({ email, isActive: true });
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Update last login
    await Admin.findByIdAndUpdate(admin._id, { lastLogin: new Date() });

    const adminPermissions = admin.permissions || stempassPermissions;

    const membership: any = await OrganizationMembership.findOne({ adminId: admin._id, status: "active" }).lean();
    const organizationId = membership?.organizationId || admin.organizationId;
    if (!organizationId) {
      return NextResponse.json({ error: "Account has not been assigned to an organization" }, { status: 403 });
    }
    const sessionToken = await createAdminSession(admin._id.toString(), organizationId.toString());

    // Remove password from response
    const adminData = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      organizationId,
      membershipRole: membership?.role || "admin",
      permissions: adminPermissions,
      lastLogin: admin.lastLogin,
    };

    const response = NextResponse.json({
      message: "Login successful",
      admin: adminData,
      token: "cookie-session",
    });
    response.cookies.set(SESSION_COOKIE, sessionToken, sessionCookieOptions);
    return response;

  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
