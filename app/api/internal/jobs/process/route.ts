import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { connectToDB } from "@/lib/connect";
import { processOutboxBatch } from "@/lib/stempassOutbox";

const safeEqual = (left: string, right: string) => {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export async function POST(request: NextRequest) {
  const secret = process.env.INTERNAL_JOB_SECRET || "";
  const supplied = request.headers.get("x-internal-job-secret") || "";
  if (!secret || !safeEqual(secret, supplied)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectToDB();
  const jobs: any[] = await processOutboxBatch(10);
  return NextResponse.json({ processed: jobs.length, jobIds: jobs.map((job) => job._id) });
}
