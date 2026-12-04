import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getActorHash, checkBlock } from "@/lib/server/security";

export const dynamic = "force-dynamic";

/** Public: look up a donation by tracking code (status check). */
export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") ?? "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "CODE_REQUIRED" }, { status: 400 });

  const donation = await db.donation.findUnique({
    where: { trackingCode: code },
    select: {
      trackingCode: true,
      donorName: true,
      isAnonymous: true,
      amountPkr: true,
      paymentMethod: true,
      transactionId: true,
      status: true,
      adminNote: true,
      createdAt: true,
    },
  });

  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ donation });
}

/** Public: donor resubmits corrected amount/details for a NEEDS_REVISION donation using the same tracking code. */
export async function PATCH(req: NextRequest) {
  try {
    const actorHash = getActorHash(req);
    const block = await checkBlock(actorHash);
    if (block.blocked) {
      return NextResponse.json({ error: "ACTOR_BLOCKED" }, { status: 429 });
    }

    const body = (await req.json().catch(() => null)) as {
      trackingCode?: string;
      amountPkr?: number;
      transactionId?: string;
      receiptData?: string | null;
    } | null;

    const code = (body?.trackingCode ?? "").trim().toUpperCase();
    if (!code) return NextResponse.json({ error: "CODE_REQUIRED" }, { status: 400 });

    const existing = await db.donation.findUnique({ where: { trackingCode: code } });
    if (!existing) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    if (existing.status !== "NEEDS_REVISION") {
      return NextResponse.json({ error: "NOT_EDITABLE" }, { status: 409 });
    }

    const amount = Math.floor(Number(body?.amountPkr));
    if (!Number.isFinite(amount) || amount < 1 || amount > 10_000_000) {
      return NextResponse.json({ error: "INVALID_AMOUNT" }, { status: 400 });
    }

    const tid = (body?.transactionId ?? existing.transactionId).trim();
    if (tid.length < 4 || tid.length > 80) {
      return NextResponse.json({ error: "INVALID_TID" }, { status: 400 });
    }

    if (tid !== existing.transactionId) {
      const dup = await db.donation.findUnique({ where: { transactionId: tid } });
      if (dup) return NextResponse.json({ error: "DUPLICATE_TID" }, { status: 409 });
    }

    let nextReceipt = existing.receiptData;
    if (body?.receiptData) {
      const trimmed = body.receiptData.trim();
      if (!trimmed.startsWith("data:image/webp") || trimmed.length > 400_000) {
        return NextResponse.json({ error: "INVALID_RECEIPT" }, { status: 400 });
      }
      nextReceipt = trimmed;
    }

    const updated = await db.donation.update({
      where: { trackingCode: code },
      data: {
        amountPkr: amount,
        transactionId: tid,
        receiptData: nextReceipt,
        status: "PENDING",
        adminNote: null,
        reviewedAt: null,
      },
      select: {
        trackingCode: true,
        donorName: true,
        isAnonymous: true,
        amountPkr: true,
        paymentMethod: true,
        transactionId: true,
        status: true,
        adminNote: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ ok: true, donation: updated });
  } catch (error) {
    console.error("revision resubmit error", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}