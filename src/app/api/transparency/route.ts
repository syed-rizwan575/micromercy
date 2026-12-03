import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pktDayRange } from "@/lib/server/cleanup";

export const dynamic = "force-dynamic";

/**
 * Public daily transparency ledger: all APPROVED donations for a PKT calendar date.
 * Never exposes tracking codes, transaction IDs or receipts.
 */
export async function GET(req: NextRequest) {
  const dateParam = req.nextUrl.searchParams.get("date");
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(dateParam ?? "")
    ? (dateParam as string)
    : new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const { start, end } = pktDayRange(dateStr);

  const donations = await db.donation.findMany({
    where: { status: "APPROVED", createdAt: { gte: start, lt: end } },
    orderBy: { createdAt: "desc" },
    select: {
      donorName: true,
      isAnonymous: true,
      amountPkr: true,
      paymentMethod: true,
      createdAt: true,
    },
  });

  const totalPkr = donations.reduce((sum, d) => sum + d.amountPkr, 0);

  return NextResponse.json({
    date: dateStr,
    donations: donations.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() })),
    totalPkr,
  });
}
