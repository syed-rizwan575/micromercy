import crypto from "crypto";
import { db } from "@/lib/db";

/**
 * Anti-spam: actor = sha256(ip + device fingerprint + user-agent).
 * wrong_attempts only increments when an ADMIN rejects a submission.
 * Escalation: stage 0 -> 5 wrong = 2h block (stage 1);
 * stage 1 -> 3 more wrong = 24h block (stage 2);
 * stage 2 -> 2 more wrong = permanent block (stage 3).
 */
export function getActorHash(req: Request): string {
  const ip =
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
    (req.headers.get("x-real-ip") ?? "").trim() ||
    "0.0.0.0";
  const fp = (req.headers.get("x-mm-fp") ?? "").trim();
  const ua = (req.headers.get("user-agent") ?? "").trim();
  return crypto.createHash("sha256").update(`${ip}|${fp}|${ua}`).digest("hex");
}

export interface BlockCheck {
  blocked: boolean;
  isPermanent: boolean;
  secondsRemaining: number;
}

export async function checkBlock(actorHash: string): Promise<BlockCheck> {
  const actor = await db.blockedActor.findUnique({ where: { actorHash } });
  if (!actor) return { blocked: false, isPermanent: false, secondsRemaining: 0 };
  if (actor.isPermanent) {
    return { blocked: true, isPermanent: true, secondsRemaining: Number.MAX_SAFE_INTEGER };
  }
  if (actor.blockedUntil && actor.blockedUntil.getTime() > Date.now()) {
    return {
      blocked: true,
      isPermanent: false,
      secondsRemaining: Math.ceil((actor.blockedUntil.getTime() - Date.now()) / 1000),
    };
  }
  return { blocked: false, isPermanent: false, secondsRemaining: 0 };
}

/** Attempts allowed within each stage before escalating. */
const STAGE_LIMITS: Record<number, number> = { 0: 5, 1: 3, 2: 2 };

/**
 * Called ONLY when an admin rejects a submission as fake/invalid.
 * Returns the new block state after applying escalation rules.
 */
export async function registerWrongAttempt(actorHash: string): Promise<BlockCheck> {
  const actor =
    (await db.blockedActor.findUnique({ where: { actorHash } })) ??
    (await db.blockedActor.create({ data: { actorHash } }));

  let stage = actor.blockStage;
  let attempts = actor.wrongAttempts + 1;
  let blockedUntil = actor.blockedUntil;
  let isPermanent = actor.isPermanent;

  const limit = STAGE_LIMITS[stage] ?? 2;
  if (attempts >= limit) {
    attempts = 0;
    if (stage === 0) {
      stage = 1;
      blockedUntil = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours
    } else if (stage === 1) {
      stage = 2;
      blockedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    } else {
      stage = 3;
      isPermanent = true;
      blockedUntil = null;
    }
  }

  await db.blockedActor.update({
    where: { id: actor.id },
    data: {
      wrongAttempts: attempts,
      blockStage: stage,
      blockedUntil,
      isPermanent,
      lastWrongAt: new Date(),
    },
  });

  return {
    blocked: isPermanent || (blockedUntil?.getTime() ?? 0) > Date.now(),
    isPermanent,
    secondsRemaining: blockedUntil
      ? Math.max(0, Math.ceil((blockedUntil.getTime() - Date.now()) / 1000))
      : Number.MAX_SAFE_INTEGER,
  };
}

export function blockMessage(check: BlockCheck): string {
  if (check.isPermanent) return "PERMANENT_BLOCK";
  return `BLOCKED_FOR_${check.secondsRemaining}_SECONDS`;
}
