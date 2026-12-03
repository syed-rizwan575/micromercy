import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Public: look up a donation by tracking code (status check). */
export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") ?? "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "CODE_REQUIRED" }, { status: 400 });

  const donation = await db.donation.findUnique({
    where: { trackingCode: code },
    select: {
      trackingCode: true,
      donorName: true,
      isAnonymous: true,
      amountPkr: true,
      paymentMethod: true,
      status: true,
      createdAt: true,
    },
  });

  if (!donation) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ donation });
}
