import { NextResponse } from "next/server";
import { isPhotoType, MAX_PHOTOS, presignPhotos, uploadsEnabled } from "@/landing/lib/photoStore";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Owner form, step 2: one presigned upload URL per house photo (`{ leadId, types: [...] }`). */
export async function POST(req: Request) {
  let body: { leadId?: unknown; types?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!uploadsEnabled()) return NextResponse.json({ enabled: false, uploads: [] });
  const leadId = typeof body.leadId === "string" && UUID.test(body.leadId) ? body.leadId : null;
  const types = Array.isArray(body.types) ? body.types.filter(isPhotoType).slice(0, MAX_PHOTOS) : [];
  if (!leadId || types.length === 0) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  try {
    return NextResponse.json({ enabled: true, uploads: await presignPhotos(leadId, types) });
  } catch (err) {
    console.error("photo presign failed", err);
    return NextResponse.json({ enabled: false, uploads: [] });
  }
}
