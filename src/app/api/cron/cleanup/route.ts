import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cleanupExpired, keepAlivePing } from "@/lib/server/cleanup";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Daily cleanup + database keep-alive (configured in vercel.json cron).
 * - Deletes resolved complaints (and screenshots) immediately.
 * - Deletes unresolved complaints older than 48 hours.
 * - Purges approved donation receipt images older than 45 days
 *   (donation text record is kept permanently).
 * - Runs a keep-alive ping so the database never goes idle.
 */
async function runCleanup() {
  const stats = await cleanupExpired();
  const keepAlive = await keepAlivePing().catch(() => false);
  return { ok: true, timestamp: new Date().toISOString(), keepAlive, ...stats };
}

export async function GET() {
  try {
    return NextResponse.json(await runCleanup());
  } catch (error) {
    console.error("cleanup error", error);
    return NextResponse.json({ error: "CLEANUP_FAILED" }, { status: 500 });
  }
}

export async function POST() {
  try {
    return NextResponse.json(await runCleanup());
  } catch (error) {
    console.error("cleanup error", error);
    return NextResponse.json({ error: "CLEANUP_FAILED" }, { status: 500 });
  }
}

// ensure db import is retained for build-time route analysis
void db;
