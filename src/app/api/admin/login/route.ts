import { NextResponse } from "next/server";
import { getAdminPassword, loginCookie } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { password?: string } | null;
  const password = body?.password ?? "";
  if (!password || password !== getAdminPassword()) {
    return NextResponse.json({ error: "INVALID_PASSWORD" }, { status: 401 });
  }
  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Set-Cookie": loginCookie() } }
  );
}
