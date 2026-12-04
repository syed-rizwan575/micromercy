import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getActorHash, checkBlock } from "@/lib/server/security";

export const dynamic = "force-dynamic";

function jsonError(error: string, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error, ...extra }, { status });
}

export async function POST(req: Request) {
  try {
    // 0. Check if donations are globally enabled by admin
    const settings = await db.siteSetting.findUnique({ where: { id: "default" } });
    if (settings && !settings.donationsEnabled) {
      return jsonError("DONATIONS_PAUSED", 503);
    }

    // 1. Anti-spam gate: block currently-blocked actors with a countdown.
    const actorHash = getActorHash(req);
    const block = await checkBlock(actorHash);
    if (block.blocked) {
      return jsonError(block.isPermanent ? "PERMANENT_BLOCK" : "ACTOR_BLOCKED", 429, {
        isPermanent: block.isPermanent,
        secondsRemaining: block.isPermanent ? null : block.secondsRemaining,
      });
    }

    const body = (await req.json()) as {
      donorName?: string;
      isAnonymous?: boolean;
      amountPkr?: number;
      paymentMethod?: string;
      transactionId?: string;
      receiptData?: string;
    };

    // 2. Validation
    const amount = Math.floor(Number(body.amountPkr));
    if (!Number.isFinite(amount) || amount < 1 || amount > 10_000_000) {
      return jsonError("INVALID_AMOUNT", 400);
    }
    const tid = (body.transactionId ?? "").trim();
    if (tid.length < 4 || tid.length > 80) {
      return jsonError("INVALID_TID", 400);
    }
    const isAnonymous = Boolean(body.isAnonymous);
    const donorName = isAnonymous ? null : (body.donorName ?? "").trim();
    if (!isAnonymous && (!donorName || donorName.length < 2 || donorName.length > 80)) {
      return jsonError("INVALID_NAME", 400);
    }
    const receipt = (body.receiptData ?? "").trim();
    if (!receipt.startsWith("data:image/webp")) {
      return jsonError("RECEIPT_REQUIRED", 400);
    }
    if (receipt.length > 400_000) {
      return jsonError("RECEIPT_TOO_LARGE", 413);
    }
    const method = (body.paymentMethod ?? "").trim();
    if (!method) return jsonError("INVALID_METHOD", 400);

    // 3. Reject duplicate Transaction IDs automatically.
    const existingTid = await db.donation.findUnique({ where: { transactionId: tid } });
    if (existingTid) return jsonError("DUPLICATE_TID", 409);

    // 4. Generate a unique tracking code MM-XXXX.
    let trackingCode = "";
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidate = `MM-${Math.floor(1000 + Math.random() * 9000)}`;
      const exists = await db.donation.findUnique({ where: { trackingCode: candidate } });
      if (!exists) {
        trackingCode = candidate;
        break;
      }
    }
    if (!trackingCode) return jsonError("CODEGEN_FAILED", 500);

    const donation = await db.donation.create({
      data: {
        trackingCode,
        donorName,
        isAnonymous,
        amountPkr: amount,
        paymentMethod: method,
        transactionId: tid,
        receiptData: receipt,
        status: "PENDING",
        actorHash,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        trackingCode: donation.trackingCode,
        status: donation.status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("submit error", error);
    return jsonError("SERVER_ERROR", 500);
  }
}