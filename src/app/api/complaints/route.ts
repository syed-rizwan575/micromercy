import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Public complaint submission (optional compressed screenshot + tracking code).
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      message?: string;
      trackingCode?: string;
      screenshotData?: string;
    };

    const message = (body.message ?? "").trim();
    if (message.length < 5 || message.length > 2000) {
      return NextResponse.json({ error: "INVALID_MESSAGE" }, { status: 400 });
    }
    const screenshot = (body.screenshotData ?? "").trim();
    if (screenshot && (!screenshot.startsWith("data:image/") || screenshot.length > 400_000)) {
      return NextResponse.json({ error: "INVALID_SCREENSHOT" }, { status: 400 });
    }
    const trackingCode = (body.trackingCode ?? "").trim().toUpperCase() || null;

    const complaint = await db.complaint.create({
      data: {
        message,
        trackingCode,
        screenshotData: screenshot || null,
        status: "OPEN",
      },
    });

    return NextResponse.json({ ok: true, id: complaint.id }, { status: 201 });
  } catch (error) {
    console.error("complaint submit error", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

/**
 * Public: fetch the caller's own complaints by ids (stored in their localStorage).
 */
export async function GET(req: NextRequest) {
  const mine = req.nextUrl.searchParams.get("mine") ?? "";
  const ids = mine
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);

  if (ids.length === 0) return NextResponse.json({ complaints: [] });

  const complaints = await db.complaint.findMany({
    where: { id: { in: ids } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    complaints: complaints.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
  });
}
