import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getActorHash } from "@/lib/server/security";
import { checkComplaintBlock } from "@/lib/server/complaint-block";

export const dynamic = "force-dynamic";

// English letters and spaces only (no numbers or special characters)
const ENGLISH_NAME_REGEX = /^[A-Za-z]+(?: [A-Za-z]+)*$/;

/**
 * Public complaint submission (mandatory English-only name + message + optional screenshot & tracking code).
 */
export async function POST(req: Request) {
  try {
    const actorHash = getActorHash(req);
    const block = await checkComplaintBlock(actorHash);
    if (block.blocked) {
      return NextResponse.json(
        {
          error: block.isPermanent ? "COMPLAINT_PERMANENT_BLOCK" : "COMPLAINT_BLOCKED",
          isPermanent: block.isPermanent,
          stage: block.stage,
          blockedUntil: block.blockedUntil,
          secondsRemaining: block.secondsRemaining,
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      submitterName?: string;
      message?: string;
      trackingCode?: string;
      screenshotData?: string;
    };

    const submitterName = (body.submitterName ?? "").trim().replace(/\s+/g, " ");
    if (
      submitterName.length < 2 ||
      submitterName.length > 60 ||
      !ENGLISH_NAME_REGEX.test(submitterName)
    ) {
      return NextResponse.json({ error: "INVALID_NAME" }, { status: 400 });
    }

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
        submitterName,
        actorHash,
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