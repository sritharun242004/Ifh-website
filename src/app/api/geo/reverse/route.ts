import { NextResponse } from "next/server";
import type { GeoAddress } from "@/landing/lib/geo";

export const dynamic = "force-dynamic";

type Ctx = Record<string, { name?: string; street_name?: string } | undefined>;

/**
 * Turns the owner's location pin into a readable address (street, area, city, district, state,
 * PIN) with Mapbox. Runs on the server so the token never reaches the page. India only.
 */
export async function GET(req: Request) {
  const token = process.env.MAPBOX_TOKEN;
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get("lat"));
  const lng = Number(url.searchParams.get("lng"));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 6 || lat > 37.5 || lng < 68 || lng > 97.5) {
    return NextResponse.json({ error: "bad_location" }, { status: 400 });
  }
  if (!token) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  try {
    const res = await fetch(
      `https://api.mapbox.com/search/geocode/v6/reverse?longitude=${lng}&latitude=${lat}` +
        `&language=en&country=in&access_token=${token}`,
      { signal: AbortSignal.timeout(6000), cache: "no-store" },
    );
    if (!res.ok) return NextResponse.json({ error: "unavailable" }, { status: 502 });
    const data = (await res.json()) as { features?: { properties?: { context?: Ctx } }[] };
    const c = data.features?.[0]?.properties?.context ?? {};
    const name = (k: string) => c[k]?.name?.trim() ?? "";
    const address: GeoAddress = {
      street: name("street") || c.address?.street_name?.trim() || "",
      area: name("neighborhood") || name("locality"),
      city: name("place"),
      district: name("district"),
      state: name("region"),
      pincode: name("postcode"),
    };
    if (!Object.values(address).some(Boolean)) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json(address, { headers: { "Cache-Control": "private, max-age=3600" } });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }
}
