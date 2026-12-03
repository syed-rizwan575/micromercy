import { NextResponse } from "next/server";
import { is_admin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return NextResponse.json({ authenticated: is_admin(req) });
}
