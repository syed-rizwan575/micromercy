import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Donor marks their own complaint as resolved (satisfied). */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  if (!body?.id) return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });

  const complaint = await db.complaint.findUnique({ where: { id: body.id } });
  if (!complaint) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  await db.complaint.update({
    where: { id: body.id },
    data: { status: "RESOLVED" },
  });
  return NextResponse.json({ ok: true });
}
