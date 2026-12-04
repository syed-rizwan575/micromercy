import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const settings = await db.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as {
    whatsappNumber?: string;
    phoneNumber?: string;
    supportEmail?: string;
    chatbotEnabled?: boolean;
    donationsEnabled?: boolean;
  } | null;

  const donationsEnabled = body?.donationsEnabled ?? true;

  const settings = await db.siteSetting.upsert({
    where: { id: "default" },
    update: {
      whatsappNumber: (body?.whatsappNumber ?? "").trim(),
      phoneNumber: (body?.phoneNumber ?? "").trim(),
      supportEmail: (body?.supportEmail ?? "").trim(),
      chatbotEnabled: Boolean(body?.chatbotEnabled),
      donationsEnabled: Boolean(donationsEnabled),
    },
    create: {
      id: "default",
      whatsappNumber: (body?.whatsappNumber ?? "").trim(),
      phoneNumber: (body?.phoneNumber ?? "").trim(),
      supportEmail: (body?.supportEmail ?? "").trim(),
      chatbotEnabled: Boolean(body?.chatbotEnabled),
      donationsEnabled: Boolean(donationsEnabled),
    },
  });
  return NextResponse.json({ settings });
}