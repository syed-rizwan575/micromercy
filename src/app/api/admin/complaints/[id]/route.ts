import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";
import { applyComplaintBlock, unblockComplaintActor } from "@/lib/server/complaint-block";

export const dynamic = "force-dynamic";

/** Admin: post an official reply to a complaint (marks it replied/resolved so cleanup options unlock). */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as { reply?: string } | null;
  const reply = (body?.reply ?? "").trim();
  if (reply.length < 2 || reply.length > 2000) {
    return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });
  }

  const complaint = await db.complaint.findUnique({ where: { id } });
  if (!complaint) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  await db.complaint.update({
    where: { id },
    data: { reply, status: "RESOLVED" },
  });
  return NextResponse.json({ ok: true });
}

/** Admin: purge screenshot only (after reply/resolve) OR block/unblock submitter device. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as {
    action?: "PURGE_SCREENSHOT" | "BLOCK_ESCALATE" | "BLOCK_PERMANENT" | "UNBLOCK";
  } | null;

  const complaint = await db.complaint.findUnique({ where: { id } });
  if (!complaint) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  if (body?.action === "PURGE_SCREENSHOT") {
    if (complaint.status !== "RESOLVED" && !complaint.reply) {
      return NextResponse.json({ error: "REPLY_REQUIRED_FIRST" }, { status: 409 });
    }
    await db.complaint.update({
      where: { id },
      data: { screenshotData: null },
    });
    return NextResponse.json({ ok: true });
  }

  if (!complaint.actorHash) {
    return NextResponse.json({ error: "NO_DEVICE_HASH" }, { status: 400 });
  }

  if (body?.action === "BLOCK_ESCALATE") {
    const status = await applyComplaintBlock(complaint.actorHash, "ESCALATE");
    return NextResponse.json({ ok: true, blockStatus: status });
  }

  if (body?.action === "BLOCK_PERMANENT") {
    const status = await applyComplaintBlock(complaint.actorHash, "PERMANENT");
    return NextResponse.json({ ok: true, blockStatus: status });
  }

  if (body?.action === "UNBLOCK") {
    await unblockComplaintActor(complaint.actorHash);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "INVALID_ACTION" }, { status: 400 });
}

/** Admin: delete a single complaint (only allowed after admin has replied/resolved it). */
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;

  const complaint = await db.complaint.findUnique({ where: { id } });
  if (!complaint) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  if (complaint.status !== "RESOLVED" && !complaint.reply) {
    return NextResponse.json({ error: "REPLY_REQUIRED_FIRST" }, { status: 409 });
  }

  await db.complaint.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}