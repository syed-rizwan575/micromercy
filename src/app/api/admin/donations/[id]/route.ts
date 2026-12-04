import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

/** Admin: fetch one donation including its receipt image. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(_req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const donation = await db.donation.findUnique({ where: { id } });
  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ donation });
}

/**
 * Admin: manually purge the screenshot image of an APPROVED donation once 3 days
 * have elapsed since approval, keeping the text & TID ledger record intact forever.
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const donation = await db.donation.findUnique({ where: { id } });
  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  if (donation.status !== "APPROVED") {
    return NextResponse.json({ error: "ONLY_APPROVED_SCREENSHOT_PURGE" }, { status: 403 });
  }
  if (!donation.receiptData) {
    return NextResponse.json({ error: "ALREADY_PURGED" }, { status: 400 });
  }
  const approvedTime = donation.reviewedAt ? donation.reviewedAt.getTime() : donation.createdAt.getTime();
  if (Date.now() - approvedTime < THREE_DAYS_MS) {
    return NextResponse.json({ error: "THREE_DAYS_NOT_ELAPSED" }, { status: 403 });
  }

  await db.donation.update({
    where: { id },
    data: { receiptData: null },
  });
  return NextResponse.json({ ok: true });
}

/**
 * Admin: delete a donation. ONLY rejected or ignored records may be deleted.
 * Approved records are permanent (protected public ledger).
 */
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const donation = await db.donation.findUnique({ where: { id } });
  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  if (donation.status !== "REJECTED" && donation.status !== "IGNORED") {
    return NextResponse.json({ error: "ONLY_REJECTED_OR_IGNORED_DELETABLE" }, { status: 403 });
  }
  await db.donation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}