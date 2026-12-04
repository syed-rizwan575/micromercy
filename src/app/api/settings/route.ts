import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Public: support contacts + chatbot & donations toggles. */
export async function GET() {
  const settings = await db.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  return NextResponse.json({
    settings: {
      whatsappNumber: settings.whatsappNumber,
      phoneNumber: settings.phoneNumber,
      supportEmail: settings.supportEmail,
      chatbotEnabled: settings.chatbotEnabled,
      donationsEnabled: settings.donationsEnabled,
    },
  });
}