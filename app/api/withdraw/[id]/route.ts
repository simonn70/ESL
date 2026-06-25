/* eslint-disable @typescript-eslint/no-explicit-any */
import { connectToDB } from "@/lib/connect";
import { NextResponse } from "next/server";
import Withdrawall from "@/app/api/model/withdrawal.model";

export const PATCH = async (req: any, { params }: { params: { id: string } }) => {
  try {
    const { id } = params;
    const { status } = await req.json();

    if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      );
    }

    await connectToDB();

    const withdrawal = await Withdrawall.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!withdrawal) {
      return NextResponse.json(
        { message: "Withdrawal not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Withdrawal status updated successfully", withdrawal },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error updating withdrawal status:", error);
    return NextResponse.json(
      { message: "Failed to update withdrawal status" },
      { status: 500 }
    );
  }
};
