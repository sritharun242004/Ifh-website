import { NextResponse } from "next/server";
import { saveTenantRequirement } from "@/landing/lib/tenants";
import { hasErrors, validateTenant } from "@/landing/lib/validate";

export const dynamic = "force-dynamic";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"];

/** Tenant mode: save (or update, same phone) a tenant's house requirement. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  // Honeypot: real users never fill this hidden field.
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true, updated: false });

  const { data, errors } = validateTenant(body);
  if (hasErrors(errors)) return NextResponse.json({ errors }, { status: 422 });

  const rawUtm = (body.utm ?? {}) as Record<string, unknown>;
  const utm: Record<string, string> = {};
  for (const k of UTM_KEYS) if (typeof rawUtm[k] === "string") utm[k] = (rawUtm[k] as string).slice(0, 200);
  const fbclid = typeof body.fbclid === "string" ? body.fbclid.slice(0, 500) : null;

  try {
    const { updated } = await saveTenantRequirement(data, { utm, fbclid });
    return NextResponse.json({ ok: true, updated });
  } catch (err) {
    console.error("[tenant] save failed", err);
    return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }
}
