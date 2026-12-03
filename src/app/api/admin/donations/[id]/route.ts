import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/** Admin: fetch one donation including its receipt image. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(_req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const donation = await db.donation.findUnique({ where: { id } });
  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ donation });
}

/**
 * Admin: delete a donation. ONLY rejected records may be deleted.
 * Approved records are permanent (protected public ledger).
 */
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const donation = await db.donation.findUnique({ where: { id } });
  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  if (donation.status !== "REJECTED") {
    return NextResponse.json({ error: "ONLY_REJECTED_DELETABLE" }, { status: 403 });
  }
  await db.donation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
