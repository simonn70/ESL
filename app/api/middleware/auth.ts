import jwt from "jsonwebtoken";
import Admin from "@/app/api/model/admin.model";
import { connectToDB } from "@/lib/connect";

export async function verifyAdminToken(authHeader: string | null) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Authorization token required");
  }

  const token = authHeader.substring(7);

  try {
    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    ) as {
      adminId: string;
      email: string;
      role: string;
      permissions: any;
    };

    // Get admin details to ensure they still exist and are active
    await connectToDB();
    const admin = await Admin.findById(decoded.adminId).select("-password");

    if (!admin || !admin.isActive) {
      throw new Error("Admin not found or inactive");
    }

    // Provide default permissions if not set
    const defaultPermissions = {
      products: {
        create: true,
        read: true,
        update: true,
        delete: false,
      },
      orders: {
        read: true,
        update: true,
      },
      customers: {
        read: true,
        update: false,
      },
    };

    return {
      adminId: admin._id,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions || defaultPermissions,
    };

  } catch (error) {
    throw new Error("Invalid or expired token");
  }
}