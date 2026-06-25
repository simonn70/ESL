import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import Order from "@/app/api/model/order.model";
import { connectToDB } from "@/lib/connect";

// Helper function to verify admin token
const verifyAdminToken = (authHeader: string | null) => {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Authorization token required");
  }

  const token = authHeader.substring(7);
  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET || "your-secret-key"
  ) as any;

  return decoded;
};

// GET - Fetch single order
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDB();
    
    const authHeader = request.headers.get("authorization");
    const decoded = verifyAdminToken(authHeader);

    if (!decoded.permissions?.orders?.read) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    const order = await Order.findById(params.id)
      .populate('items.productId', 'name mainImage')
      .populate('processedBy', 'name email');
    
    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });

  } catch (error: any) {
    console.error("Fetch order error:", error);
    
    if (error.message === "Authorization token required") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT - Update order status
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDB();
    
    const authHeader = request.headers.get("authorization");
    const decoded = verifyAdminToken(authHeader);

    if (!decoded.permissions?.orders?.update) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    const updateData = await request.json();
    updateData.processedBy = decoded.adminId;

    const order = await Order.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    )
      .populate('items.productId', 'name mainImage')
      .populate('processedBy', 'name email');

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Order updated successfully",
      order
    });

  } catch (error: any) {
    console.error("Update order error:", error);
    
    if (error.message === "Authorization token required") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}