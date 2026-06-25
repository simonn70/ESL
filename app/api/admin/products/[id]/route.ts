/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import Product from "@/app/api/model/product.model";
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ) as { adminId: string; permissions: any };

  return decoded;
};

// GET - Fetch single product
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDB();
    
    const product = await Product.findById(params.id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');
    
    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ product });

  } catch (error) {
    console.error("Fetch product error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT - Update product
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDB();
    
    const authHeader = request.headers.get("authorization");
    const decoded = verifyAdminToken(authHeader);

    if (!decoded.permissions?.products?.update) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    const updateData = await request.json();
    updateData.updatedBy = decoded.adminId;

    const product = await Product.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    )
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Product updated successfully",
      product
    });

  } catch (error: any) {
    console.error("Update product error:", error);
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Product with this SKU already exists" },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete product
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDB();
    
    const authHeader = request.headers.get("authorization");
    const decoded = verifyAdminToken(authHeader);

    if (!decoded.permissions?.products?.delete) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    const product = await Product.findByIdAndDelete(params.id);

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Product deleted successfully"
    });

  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}