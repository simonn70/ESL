import crypto from "crypto";
import AdminSession from "@/app/api/model/adminSession.model";

export const SESSION_COOKIE = "stempass_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

export const hashSessionToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const createAdminSession = async (adminId: string, organizationId: string) => {
  const token = crypto.randomBytes(32).toString("base64url");
  await AdminSession.create({
    tokenHash: hashSessionToken(token),
    adminId,
    organizationId,
    expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000),
  });
  return token;
};

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
