import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectToDB } from "@/lib/connect";
import Order from "@/app/api/model/order.model";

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

export async function GET(request: NextRequest) {
  try {
    await connectToDB();
    
    const authHeader = request.headers.get("authorization");
    const decoded = verifyAdminToken(authHeader);

    if (!decoded.permissions?.customers?.read) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    // Build aggregation pipeline to get unique customers from orders
    const pipeline = [];

    // Match orders based on search criteria
    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { 'customer.name': { $regex: search, $options: 'i' } },
            { 'customer.email': { $regex: search, $options: 'i' } },
            { 'customer.phone': { $regex: search, $options: 'i' } }
          ]
        }
      });
    }

    // Group by customer email to get unique customers
    pipeline.push({
      $group: {
        _id: "$customer.email",
        name: { $first: "$customer.name" },
        email: { $first: "$customer.email" },
        phone: { $first: "$customer.phone" },
        address: { $first: "$customer.address" },
        totalOrders: { $sum: 1 },
        totalSpent: { $sum: "$total" },
        lastOrderDate: { $max: "$createdAt" },
        firstOrderDate: { $min: "$createdAt" },
        orders: { $push: "$orderNumber" }
      }
    });

    // Sort by last order date (most recent first)
    pipeline.push({ $sort: { lastOrderDate: -1 } });

    // Get total count for pagination
    const countPipeline = [...pipeline, { $count: "total" }];
    const countResult = await Order.aggregate(countPipeline);
    const total = countResult[0]?.total || 0;

    // Add pagination
    pipeline.push({ $skip: (page - 1) * limit });
    pipeline.push({ $limit: limit });

    const customers = await Order.aggregate(pipeline);

    // Format the response to match expected customer structure
    const formattedCustomers = customers.map(customer => ({
      _id: customer._id, // Using email as unique identifier
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      totalOrders: customer.totalOrders,
      totalSpent: customer.totalSpent,
      lastOrderDate: customer.lastOrderDate,
      createdAt: customer.firstOrderDate,
      isActive: true, // Derived from having orders
      orders: customer.orders
    }));

    return NextResponse.json({
      customers: formattedCustomers,
      pagination: {
        page,
        limit,
        totalCustomers: total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error: any) {
    console.error("Get customers from orders error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch customers" },
      { status: 500 }
    );
  }
}

// Customers are now derived from orders, so we don't need POST
export async function POST() {
  return NextResponse.json(
    { error: "Customers are automatically created from orders" },
    { status: 405 }
  );
}