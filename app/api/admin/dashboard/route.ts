import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import Product from "@/app/api/model/product.model";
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

// Helper function to get unique customers count from orders
const getUniqueCustomersCount = async () => {
  const result = await Order.aggregate([
    { $group: { _id: "$customer.email" } },
    { $count: "uniqueCustomers" }
  ]);
  return result[0]?.uniqueCustomers || 0;
};

// Helper function to get customers change percentage
const getCustomersChange = async () => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [currentCustomers, previousCustomers] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: "$customer.email" } },
      { $count: "uniqueCustomers" }
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } } },
      { $group: { _id: "$customer.email" } },
      { $count: "uniqueCustomers" }
    ])
  ]);

  const current = currentCustomers[0]?.uniqueCustomers || 0;
  const previous = previousCustomers[0]?.uniqueCustomers || 0;
  
  if (previous === 0) return current > 0 ? '+100%' : '0%';
  
  const change = ((current - previous) / previous * 100);
  return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
};

// GET - Dashboard metrics
export async function GET(request: NextRequest) {
  try {
    await connectToDB();
    
    const authHeader = request.headers.get("authorization");
    verifyAdminToken(authHeader); // Just verify token exists

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Get basic counts
    const [
      totalProducts,
      activeProducts,
      totalOrders,
      recentOrders,
      pendingOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Order.countDocuments({ status: 'pending' }),
    ]);

    // Get revenue data
    const revenueData = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueData[0]?.total || 0;

    // Get previous month revenue for comparison
    const prevRevenueData = await Order.aggregate([
      { 
        $match: { 
          paymentStatus: 'paid', 
          createdAt: { $gte: lastMonth, $lt: thirtyDaysAgo } 
        } 
      },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const prevRevenue = prevRevenueData[0]?.total || 0;
    const revenueChange = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue * 100).toFixed(1) : '0';

    // Get order count changes
    const prevOrders = await Order.countDocuments({
      createdAt: { $gte: lastMonth, $lt: thirtyDaysAgo }
    });
    const orderChange = prevOrders > 0 ? ((recentOrders - prevOrders) / prevOrders * 100).toFixed(1) : '0';

    // Get recent activity (last 10 orders)
    const recentActivity = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('orderNumber status total createdAt customer.name')
      .lean();

    // Get low stock products
    const lowStockProducts = await Product.find({ stock: { $lte: 5 }, isActive: true })
      .select('name stock sku')
      .sort({ stock: 1 })
      .limit(5);

    // Get top selling products (most ordered in last 30 days)
    const topProducts = await Order.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $unwind: '$items' },
      { 
        $group: { 
          _id: '$items.productId', 
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        } 
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          name: '$product.name',
          totalSold: 1,
          revenue: 1,
          image: '$product.mainImage'
        }
      }
    ]);

    return NextResponse.json({
      metrics: {
        totalProducts: {
          value: totalProducts,
          active: activeProducts,
          change: '0' // Could calculate if we track historical data
        },
        totalOrders: {
          value: totalOrders,
          recent: recentOrders,
          pending: pendingOrders,
          change: orderChange
        },
        totalRevenue: {
          value: totalRevenue,
          change: revenueChange
        },
        customers: {
          value: await getUniqueCustomersCount(),
          change: await getCustomersChange()
        }
      },
      recentActivity,
      lowStockProducts,
      topProducts
    });

  } catch (error: any) {
    console.error("Dashboard metrics error:", error);
    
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
