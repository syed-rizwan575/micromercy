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

  const hashes = Array.from(new Set(complaints.map((c) => c.actorHash).filter(Boolean)));
  const actors =
    hashes.length > 0
      ? await db.blockedActor.findMany({ where: { actorHash: { in: hashes } } })
      : [];
  const actorMap = new Map(actors.map((a) => [a.actorHash, a]));
  const now = Date.now();

  return NextResponse.json({
    complaints: complaints.map((c) => {
      const actor = c.actorHash ? actorMap.get(c.actorHash) : undefined;
      const stage = actor?.complaintBlockStage ?? 0;
      const isPermanent = Boolean(actor?.complaintIsPermanent || stage >= 4);
      const blockedUntil = actor?.complaintBlockedUntil
        ? actor.complaintBlockedUntil.toISOString()
        : null;
      const isBlockedNow =
        isPermanent ||
        Boolean(actor?.complaintBlockedUntil && actor.complaintBlockedUntil.getTime() > now);

      return {
        ...c,
        createdAt: c.createdAt.toISOString(),
        blockStatus: {
          stage,
          isPermanent,
          blockedUntil,
          isBlockedNow,
        },
      };
    }),
  });
}

/** Admin: purge expired complaints (older than 48h) immediately. */
export async function POST(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const result = await cleanupExpired();
  return NextResponse.json({ ok: true, ...result });
}