import { NextResponse } from "next/server";
import { logoutCookie } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Set-Cookie": logoutCookie() } }
  );
}
