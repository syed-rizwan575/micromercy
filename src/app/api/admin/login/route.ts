import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminPassword, loginCookie } from "@/lib/server/auth";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function safePasswordEqual(input: string, expected: string): boolean {
  const inputBuf = Buffer.from(input, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (inputBuf.length !== expectedBuf.length) {
    // Run a dummy comparison to keep response time constant
    crypto.timingSafeEqual(expectedBuf, expectedBuf);
    return false;
  }
  return crypto.timingSafeEqual(inputBuf, expectedBuf);
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const bucketKey = `admin-login:${ip}`;

  // Allow up to 5 failed attempts per IP within 15 minutes
  const limit = checkRateLimit(bucketKey, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "RATE_LIMITED", retryAfterSec: limit.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const body = (await req.json().catch(() => null)) as { password?: string } | null;
  const password = body?.password ?? "";
  const expected = getAdminPassword();

  if (!password || !expected || !safePasswordEqual(password, expected)) {
    return NextResponse.json({ error: "INVALID_PASSWORD" }, { status: 401 });
  }

  // Clear failed attempt count on successful admin login
  resetRateLimit(bucketKey);

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Set-Cookie": loginCookie() } }
  );
}