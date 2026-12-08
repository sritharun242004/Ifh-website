import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminToken } from "@/landing/lib/admin-auth";
import { summarise } from "@/landing/lib/visits";

export const dynamic = "force-dynamic";

function authed(req: NextRequest): boolean {
  const token = adminToken();
  return !!token && req.cookies.get(ADMIN_COOKIE)?.value === token;
}

/** Visit analytics for the admin: ?days=1|7|30|90. */
export async function GET(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const asked = Number(req.nextUrl.searchParams.get("days"));
  const days = [1, 7, 30, 90].includes(asked) ? asked : 7;
  try {
    return NextResponse.json(await summarise(days), { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[admin/analytics] failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
