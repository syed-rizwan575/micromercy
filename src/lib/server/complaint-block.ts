import { db } from "@/lib/db";

const STAGE_DURATIONS_MS: Record<number, number> = {
  1: 24 * 60 * 60 * 1000,       // 1st block: 24 hours
  2: 72 * 60 * 60 * 1000,       // 2nd block: 72 hours
  3: 30 * 24 * 60 * 60 * 1000,  // 3rd block: 30 days (1 month)
};

export interface ComplaintBlockStatus {
  blocked: boolean;
  stage: number; // 0 none, 1 (24h), 2 (72h), 3 (30d), 4 permanent
  isPermanent: boolean;
  blockedUntil: string | null;
  secondsRemaining: number | null;
}

/**
 * Checks whether a device (actorHash) is currently restricted from submitting complaints.
 */
export async function checkComplaintBlock(actorHash: string): Promise<ComplaintBlockStatus> {
  if (!actorHash) {
    return { blocked: false, stage: 0, isPermanent: false, blockedUntil: null, secondsRemaining: null };
  }

  const actor = await db.blockedActor.findUnique({ where: { actorHash } });
  if (!actor) {
    return { blocked: false, stage: 0, isPermanent: false, blockedUntil: null, secondsRemaining: null };
  }

  if (actor.complaintIsPermanent || actor.complaintBlockStage >= 4) {
    return {
      blocked: true,
      stage: 4,
      isPermanent: true,
      blockedUntil: null,
      secondsRemaining: null,
    };
  }

  if (actor.complaintBlockedUntil && actor.complaintBlockedUntil.getTime() > Date.now()) {
    return {
      blocked: true,
      stage: actor.complaintBlockStage,
      isPermanent: false,
      blockedUntil: actor.complaintBlockedUntil.toISOString(),
      secondsRemaining: Math.ceil((actor.complaintBlockedUntil.getTime() - Date.now()) / 1000),
    };
  }

  return {
    blocked: false,
    stage: actor.complaintBlockStage,
    isPermanent: false,
    blockedUntil: null,
    secondsRemaining: null,
  };
}

/**
 * Escalates a device's complaint block stage (1 -> 24h, 2 -> 72h, 3 -> 30d, 4 -> permanent)
 * or immediately applies a permanent block when mode === "PERMANENT".
 */
export async function applyComplaintBlock(
  actorHash: string,
  mode: "ESCALATE" | "PERMANENT"
): Promise<ComplaintBlockStatus> {
  const existing = await db.blockedActor.findUnique({ where: { actorHash } });
  const currentStage = existing?.complaintBlockStage ?? 0;
  const nextStage = mode === "PERMANENT" ? 4 : Math.min(4, currentStage + 1);
  const isPermanent = nextStage >= 4;
  const blockedUntil = isPermanent
    ? null
    : new Date(Date.now() + (STAGE_DURATIONS_MS[nextStage] ?? STAGE_DURATIONS_MS[1]));

  await db.blockedActor.upsert({
    where: { actorHash },
    create: {
      actorHash,
      complaintBlockStage: nextStage,
      complaintBlockedUntil: blockedUntil,
      complaintIsPermanent: isPermanent,
    },
    update: {
      complaintBlockStage: nextStage,
      complaintBlockedUntil: blockedUntil,
      complaintIsPermanent: isPermanent,
    },
  });

  return checkComplaintBlock(actorHash);
}

/**
 * Unblocks a device immediately (resets stage to 0).
 */
export async function unblockComplaintActor(actorHash: string): Promise<void> {
  const existing = await db.blockedActor.findUnique({ where: { actorHash } });
  if (!existing) return;
  await db.blockedActor.update({
    where: { actorHash },
    data: {
      complaintBlockStage: 0,
      complaintBlockedUntil: null,
      complaintIsPermanent: false,
    },
  });
}