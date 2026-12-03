import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/** Admin: post an official reply to a complaint. */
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

  await db.complaint.update({ where: { id }, data: { reply } });
  return NextResponse.json({ ok: true });
}

/** Admin: delete a single complaint (and its screenshot). */
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  await db.complaint.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
