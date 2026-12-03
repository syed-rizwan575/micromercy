import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

/** Admin: sortable/filterable donations list (receipts fetched separately). */
export async function GET(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const status = req.nextUrl.searchParams.get("status") ?? "ALL";
  const sort = req.nextUrl.searchParams.get("sort") ?? "date_desc";

  const where = ["PENDING", "APPROVED", "REJECTED"].includes(status)
    ? { status }
    : {};

  const orderBy =
    sort === "amount_desc"
      ? ({ amountPkr: "desc" as const })
      : sort === "amount_asc"
        ? ({ amountPkr: "asc" as const })
        : sort === "date_asc"
          ? ({ createdAt: "asc" as const })
          : ({ createdAt: "desc" as const });

  const donations = await db.donation.findMany({
    where,
    orderBy,
    select: {
      id: true,
      trackingCode: true,
      donorName: true,
      isAnonymous: true,
      amountPkr: true,
      paymentMethod: true,
      transactionId: true,
      status: true,
      createdAt: true,
      receiptData: false,
    },
    take: 200,
  });

  const counts = {
    PENDING: await db.donation.count({ where: { status: "PENDING" } }),
    APPROVED: await db.donation.count({ where: { status: "APPROVED" } }),
    REJECTED: await db.donation.count({ where: { status: "REJECTED" } }),
  };

  return NextResponse.json({
    donations: donations.map((d) => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
    })),
    counts,
  });
}
