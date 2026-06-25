import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import Admin from "@/app/api/model/admin.model";
import { connectToDB } from "@/lib/connect";

export async function POST(request: NextRequest) {
  try {
    await connectToDB();
    
    // Check for super admin key (this endpoint should only be used by super admin)
    const { name, email, password, superAdminKey, role = "admin" } = await request.json();

    // Validate super admin key (this should be set in environment variables)
    const requiredKey = process.env.SUPER_ADMIN_KEY;
    if (!requiredKey || superAdminKey !== requiredKey) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 403 }
      );
    }

    // Validate input
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return NextResponse.json(
        { error: "Admin with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create admin
    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    // Remove password from response
    const adminData = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions,
      createdAt: admin.createdAt,
    };

    return NextResponse.json({
      message: "Admin created successfully",
      admin: adminData,
    }, { status: 201 });

  } catch (error) {
    console.error("Admin registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}