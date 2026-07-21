import { NextRequest, NextResponse } from "next/server";
import AdminSession from "@/app/api/model/adminSession.model";
import { connectToDB } from "@/lib/connect";
import { hashSessionToken, SESSION_COOKIE } from "@/lib/stempassSessions";

export async function POST(request: NextRequest) {
  await connectToDB();
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) await AdminSession.updateOne({ tokenHash: hashSessionToken(token) }, { revokedAt: new Date() });
  const response = NextResponse.json({ message: "Logged out" });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
