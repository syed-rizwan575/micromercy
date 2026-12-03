import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const accounts = await db.paymentAccount.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ accounts });
}

export async function POST(req: NextRequest) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as {
    method?: string;
    accountTitle?: string;
    accountNumber?: string;
    iban?: string | null;
    instructions?: string | null;
    qrCodeData?: string | null;
    isActive?: boolean;
    sortOrder?: number;
  } | null;

  const method = (body?.method ?? "").trim();
  const accountTitle = (body?.accountTitle ?? "").trim();
  const accountNumber = (body?.accountNumber ?? "").trim();
  if (!method || !accountTitle || !accountNumber) {
    return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });
  }

  const account = await db.paymentAccount.create({
    data: {
      method,
      accountTitle,
      accountNumber,
      iban: (body?.iban ?? "").trim() || null,
      instructions: (body?.instructions ?? "").trim() || null,
      qrCodeData: body?.qrCodeData?.startsWith("data:image/") ? body.qrCodeData : null,
      isActive: body?.isActive ?? true,
      sortOrder: body?.sortOrder ?? 100,
    },
  });
  return NextResponse.json({ account }, { status: 201 });
}
