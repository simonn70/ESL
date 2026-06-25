import { NextRequest, NextResponse } from "next/server";
import { connectToDB } from "@/lib/connect";
import Order from "@/app/api/model/order.model";
import Customer from "@/app/api/model/customer.model";
import Product from "@/app/api/model/product.model";

export async function POST(request: NextRequest) {
  try {
    await connectToDB();
    
    const orderData = await request.json();
    
    // Validate required fields
    const { customer, items, payment } = orderData;
    
    if (!customer || !customer.name || !customer.email || !customer.phone) {
      return NextResponse.json(
        { error: "Customer information is required" },
        { status: 400 }
      );
    }
    
    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "Order items are required" },
        { status: 400 }
      );
    }

    // Calculate totals
    let subtotal = 0;
    const processedItems = [];

    for (const item of items) {
      // Verify product exists and is active
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Product ${item.name} is not available` },
          { status: 400 }
        );
      }

      // Check stock
      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${item.name}. Available: ${product.stock}` },
          { status: 400 }
        );
      }

      const itemSubtotal = item.price * item.quantity;
      subtotal += itemSubtotal;

      processedItems.push({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        image: item.image,
        subtotal: itemSubtotal
      });

      // Update product stock
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } }
      );
    }

    const shipping = 0; // No shipping fee - clients handle delivery costs
    const tax = orderData.tax || 0;
    const discount = orderData.discount || 0;
    const total = subtotal + tax - discount;

    // Generate order number
    const orderNumber = 'ER' + Date.now().toString();

    // Create order
    const order = await Order.create({
      orderNumber,
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address
      },
      items: processedItems,
      subtotal,
      shipping,
      tax,
      total,
      status: 'pending',
      paymentMethod: payment.method || 'paystack',
      paymentStatus: 'pending',
      shippingMethod: orderData.shippingMethod || 'standard'
    });

    // Create or update customer record
    await Customer.findOneAndUpdate(
      { email: customer.email },
      {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        $inc: { 
          totalOrders: 1,
          totalSpent: total
        },
        lastOrderDate: new Date(),
        $push: { orders: order._id }
      },
      { upsert: true, new: true }
    );

    // Return order with Paystack initialization data
    return NextResponse.json({
      message: "Order created successfully",
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        total: order.total,
        status: order.status,
        paymentStatus: order.paymentStatus
      },
      paystack: {
        reference: orderNumber,
        amount: total * 100, // Paystack expects amount in kobo
        email: customer.email,
        currency: 'NGN'
      }
    }, { status: 201 });

  } catch (error: any) {
    console.error("Create order error:", error);
    
    return NextResponse.json(
      { error: error.message || "Failed to create order" },
      { status: 500 }
    );
  }
}