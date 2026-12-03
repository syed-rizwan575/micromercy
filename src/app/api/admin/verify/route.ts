import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";
import { registerWrongAttempt, type BlockCheck } from "@/lib/server/security";

export const dynamic = "force-dynamic";

/**
 * Admin verification endpoint.
 * APPROVE: marks the donation verified; it appears in the public ledger.
 * REJECT: marks it rejected AND registers a wrong attempt for the donor's
 * hashed IP + device fingerprint, applying escalating block rules.
 */
export async function POST(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as
    | { id?: string; action?: "APPROVE" | "REJECT" }
    | null;
  const id = body?.id;
  const action = body?.action;
  if (!id || (action !== "APPROVE" && action !== "REJECT")) {
    return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });
  }

  const donation = await db.donation.findUnique({ where: { id } });
  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  if (donation.status !== "PENDING") {
    return NextResponse.json({ error: "ALREADY_REVIEWED" }, { status: 409 });
  }

  let block: BlockCheck | null = null;
  if (action === "APPROVE") {
    await db.donation.update({
      where: { id },
      data: { status: "APPROVED", reviewedAt: new Date() },
    });
  } else {
    await db.donation.update({
      where: { id },
      data: { status: "REJECTED", reviewedAt: new Date() },
    });
    // Escalating anti-spam: only admin rejections count as wrong attempts.
    block = await registerWrongAttempt(donation.actorHash);
  }

  return NextResponse.json({ ok: true, status: action === "APPROVE" ? "APPROVED" : "REJECTED", block });
}
