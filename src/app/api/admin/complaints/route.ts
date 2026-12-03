import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";
import { cleanupExpired } from "@/lib/server/cleanup";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const complaints = await db.complaint.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({
    complaints: complaints.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
  });
}

/** Admin: purge resolved + expired complaints immediately. */
export async function POST(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const result = await cleanupExpired();
  return NextResponse.json({ ok: true, ...result });
}
