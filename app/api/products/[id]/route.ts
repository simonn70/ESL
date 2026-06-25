import { NextRequest, NextResponse } from "next/server";
import { connectToDB } from "@/lib/connect";
import Product from "@/app/api/model/product.model";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDB();
    
    const product = await Product.findById(params.id);
    
    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ product });

  } catch (error: any) {
    console.error("Get product error:", error);
    
    if (error.name === 'CastError') {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}