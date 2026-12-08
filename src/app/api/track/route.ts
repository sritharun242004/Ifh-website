import { NextResponse } from "next/server";
import { parseVisit, saveVisit } from "@/landing/lib/visits";

export const dynamic = "force-dynamic";

/** Visit beacon from the landing page (navigator.sendBeacon, text/plain JSON). Always 204. */
export async function POST(req: Request) {
  try {
    const text = await req.text();
    if (text.length > 8000) return new NextResponse(null, { status: 204 });
    const visit = parseVisit(JSON.parse(text));
    if (visit) await saveVisit(visit);
  } catch (err) {
    console.error("[track] failed", err);
  }
  return new NextResponse(null, { status: 204 });
}
