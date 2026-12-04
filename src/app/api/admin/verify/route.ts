import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";
import { registerWrongAttempt, type BlockCheck } from "@/lib/server/security";

export const dynamic = "force-dynamic";

type VerifyAction = "APPROVE" | "REJECT" | "IGNORE" | "RETURN";

export async function POST(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as
    | { id?: string; action?: VerifyAction; note?: string }
    | null;
  const id = body?.id;
  const action = body?.action;
  if (!id || !action || !["APPROVE", "REJECT", "IGNORE", "RETURN"].includes(action)) {
    return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });
  }

  const donation = await db.donation.findUnique({ where: { id } });
  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  if (donation.status !== "PENDING") {
    return NextResponse.json({ error: "ALREADY_REVIEWED" }, { status: 409 });
  }

  let block: BlockCheck | null = null;
  let nextStatus = "APPROVED";

  if (action === "APPROVE") {
    nextStatus = "APPROVED";
    await db.donation.update({
      where: { id },
      data: { status: "APPROVED", adminNote: null, reviewedAt: new Date() },
    });
  } else if (action === "REJECT") {
    nextStatus = "REJECTED";
    await db.donation.update({
      where: { id },
      data: { status: "REJECTED", reviewedAt: new Date() },
    });
    // Escalating anti-spam: ONLY explicit admin rejections count as wrong attempts.
    block = await registerWrongAttempt(donation.actorHash);
  } else if (action === "IGNORE") {
    nextStatus = "IGNORED";
    await db.donation.update({
      where: { id },
      data: { status: "IGNORED", reviewedAt: new Date() },
    });
  } else if (action === "RETURN") {
    const note = (body?.note ?? "").trim();
    if (note.length < 3 || note.length > 500) {
      return NextResponse.json({ error: "NOTE_REQUIRED" }, { status: 400 });
    }
    nextStatus = "NEEDS_REVISION";
    await db.donation.update({
      where: { id },
      data: {
        status: "NEEDS_REVISION",
        adminNote: note,
        reviewedAt: new Date(),
      },
    });
  }

  return NextResponse.json({ ok: true, status: nextStatus, block });
}