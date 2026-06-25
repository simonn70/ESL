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

  // Provide default permissions if not set in token
  if (!decoded.permissions) {
    decoded.permissions = {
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
  }

  return decoded;
};

// GET - Fetch all orders
export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let query: any = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
        { 'customer.email': { $regex: search, $options: 'i' } }
      ];
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate + 'T23:59:59.999Z');
    }

    const skip = (page - 1) * limit;
    
    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('items.productId', 'name')
        .populate('processedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(query)
    ]);

    return NextResponse.json({
      orders,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: total
      }
    });

  } catch (error: any) {
    console.error("Fetch orders error:", error);
    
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

// POST - Create new order (for testing purposes)
export async function POST(request: NextRequest) {
  try {
    await connectToDB();
    
    const orderData = await request.json();
    
    // Generate order number if not provided
    if (!orderData.orderNumber) {
      const timestamp = Date.now().toString(36);
      const random = Math.random().toString(36).substr(2, 5);
      orderData.orderNumber = `ER-${timestamp}-${random}`.toUpperCase();
    }

    const order = await Order.create(orderData);
    
    const populatedOrder = await Order.findById(order._id)
      .populate('items.productId', 'name')
      .populate('processedBy', 'name email');

    return NextResponse.json({
      message: "Order created successfully",
      order: populatedOrder
    }, { status: 201 });

  } catch (error: any) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}