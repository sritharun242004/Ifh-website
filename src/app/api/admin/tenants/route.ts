import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminToken } from "@/landing/lib/admin-auth";
import { deleteTenant, listTenants, setTenantStatus, TENANT_STATUSES, type TenantStatus } from "@/landing/lib/tenants";

export const dynamic = "force-dynamic";

function authed(req: NextRequest): boolean {
  const token = adminToken();
  return !!token && req.cookies.get(ADMIN_COOKIE)?.value === token;
}

export async function GET(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const tenants = await listTenants();
    return NextResponse.json({ tenants }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[admin/tenants] list failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { token?: unknown; status?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (typeof body.token !== "string" || typeof body.status !== "string" || !TENANT_STATUSES.includes(body.status as TenantStatus)) {
    return NextResponse.json({ error: "Invalid token or status" }, { status: 422 });
  }
  try {
    const ok = await setTenantStatus(body.token, body.status as TenantStatus);
    return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_found" }, { status: 404 });
  } catch (err) {
    console.error("[admin/tenants] update failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

/** Permanently delete one record (used to clear test entries). Body: { token }. */
export async function DELETE(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { token?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (typeof body.token !== "string") return NextResponse.json({ error: "Invalid token" }, { status: 422 });
  try {
    const ok = await deleteTenant(body.token);
    return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_found" }, { status: 404 });
  } catch (err) {
    console.error("[admin/tenants] delete failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
