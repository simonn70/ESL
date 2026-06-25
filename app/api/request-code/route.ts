/* eslint-disable @typescript-eslint/no-explicit-any */
import { connectToDB } from "@/lib/connect";
import User from "@/app/api/model/user.model";
import { NextResponse } from "next/server";
import axios from "axios";

export const POST = async (req: any) => {
  try {
    const { contact } = await req.json();

    if (!contact) {
      return NextResponse.json(
        { message: "Contact number is required" },
        { status: 400 }
      );
    }

    await connectToDB();

    // Find user by contact number
    const user = await User.findOne({ contact });

    if (!user) {
      return NextResponse.json(
        { message: "No account found with this contact number" },
        { status: 404 }
      );
    }

    // Generate a 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Save the verification code to the user (expires in 10 minutes)
    user.verificationCode = verificationCode;
    user.verificationCodeExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // Send SMS with verification code using mNotify
    const apiKey = process.env.MNOTIFY_API_KEY || "OY5gUf0v1vwiGGzvUMtYIv3U9";
    const senderId = process.env.MNOTIFY_SENDER_ID || "KAN";
    const message = `Your password reset code is: ${verificationCode}. This code will expire in 10 minutes.`;

    const mNotifyUrl = `https://apps.mnotify.net/smsapi?key=${apiKey}&to=${contact}&msg=${encodeURIComponent(
      message
    )}&sender_id=${senderId}`;

    try {
      const response = await axios.post(mNotifyUrl);
      if (response.data.status === "1000") {
        console.log("Verification code sent successfully to", contact);
      } else {
        console.log(`Failed to send SMS: ${response.data.status}`);
      }
    } catch (smsError) {
      console.error("Error sending SMS:", smsError);
      return NextResponse.json(
        { message: "Failed to send verification code. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Verification code sent to your phone number" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error in request-code:", error);
    return NextResponse.json(
      { message: "An error occurred. Please try again." },
      { status: 500 }
    );
  }
};
