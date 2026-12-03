import { db } from "@/lib/db";

/** PKT = UTC+5. Returns [start, end) UTC Date bounds covering the given PKT calendar day. */
export function pktDayRange(dateStr: string): { start: Date; end: Date } {
  const [y, m, d] = dateStr.split("-").map(Number);
  // PKT midnight = UTC date minus 5 hours
  const start = new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - 5 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}

export async function cleanupExpired(): Promise<{
  resolvedComplaints: number;
  expiredComplaints: number;
  purgedReceipts: number;
}> {
  const now = new Date();

  // 1. Delete resolved complaints (and their screenshots) immediately.
  const resolvedComplaints = await db.complaint.deleteMany({
    where: { status: "RESOLVED" },
  });

  // 2. Delete unresolved complaints older than 48 hours.
  const expiredComplaints = await db.complaint.deleteMany({
    where: {
      status: "OPEN",
      createdAt: { lt: new Date(now.getTime() - 48 * 60 * 60 * 1000) },
    },
  });

  // 3. Purge approved donation receipts older than 45 days, keep the text record forever.
  const purgedReceipts = await db.donation.updateMany({
    where: {
      status: "APPROVED",
      reviewedAt: { lt: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000) },
      NOT: { receiptData: null },
    },
    data: { receiptData: null },
  });

  return {
    resolvedComplaints: resolvedComplaints.count,
    expiredComplaints: expiredComplaints.count,
    purgedReceipts: purgedReceipts.count,
  };
}

/** 7-day database keep-alive ping. */
export async function keepAlivePing(): Promise<boolean> {
  await db.$queryRaw`SELECT 1`;
  return true;
}
