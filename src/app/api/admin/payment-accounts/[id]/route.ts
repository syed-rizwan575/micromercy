import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { is_admin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const existing = await db.paymentAccount.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const body = (await req.json().catch(() => null)) as {
    method?: string;
    accountTitle?: string;
    accountNumber?: string;
    iban?: string | null;
    instructions?: string | null;
    qrCodeData?: string | null;
    isActive?: boolean;
  } | null;

  const account = await db.paymentAccount.update({
    where: { id },
    data: {
      ...(body?.method !== undefined ? { method: body.method.trim() } : {}),
      ...(body?.accountTitle !== undefined ? { accountTitle: body.accountTitle.trim() } : {}),
      ...(body?.accountNumber !== undefined ? { accountNumber: body.accountNumber.trim() } : {}),
      ...(body?.iban !== undefined ? { iban: body.iban?.trim() || null } : {}),
      ...(body?.instructions !== undefined
        ? { instructions: body.instructions?.trim() || null }
        : {}),
      ...(body?.qrCodeData !== undefined
        ? { qrCodeData: body.qrCodeData?.startsWith("data:image/") ? body.qrCodeData : null }
        : {}),
      ...(body?.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
    },
  });
  return NextResponse.json({ account });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!is_admin(req)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  await db.paymentAccount.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
