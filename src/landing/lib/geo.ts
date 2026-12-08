import { config } from "@/landing/config";

/* The address found for the owner's "Use my location" pin (Mapbox reverse geocoding). */
export type GeoAddress = {
  street: string;
  area: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
};

/** One line for storage and the admin: "North Chokkar Street, Tenkasi, Tenkasi district, Tamil Nadu 627811". */
export function addressLine(a: GeoAddress) {
  const district = a.district && a.district !== a.city ? `${a.district} district` : "";
  const tail = [a.state, a.pincode].filter(Boolean).join(" ");
  return [a.street, a.area, a.city, district, tail].filter(Boolean).join(", ");
}

/** Town centres for the "is this pin near the town you picked?" check. */
export const TOWN_CENTRES: Record<string, [number, number]> = {
  Tenkasi: [8.9594, 77.3152],
  Tirunelveli: [8.7139, 77.7567],
  Kanyakumari: [8.0883, 77.5385],
  Nagercoil: [8.1833, 77.4119],
  Thoothukudi: [8.7642, 78.1348],
};

/** Straight-line distance in km. */
export function kmBetween([lat1, lng1]: [number, number], [lat2, lng2]: [number, number]) {
  const r = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** Readings worse than this are network guesses, not GPS: don't save them. */
export const MAX_ACCURACY_M = 1500;
/** A pin further than this from the town picked is almost certainly not the property. */
export const MAX_TOWN_KM = 50;

/**
 * Best GPS fix within `ms`: phones often report a rough network fix first and sharpen it over a
 * few seconds, so keep the most accurate reading and stop early once it is good enough.
 */
export function bestPosition(ms = 15000, goodEnoughM = 50): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    let best: GeolocationPosition | null = null;
    const finish = () => {
      navigator.geolocation.clearWatch(id);
      clearTimeout(timer);
      if (best) resolve(best);
      else reject(new Error("no_fix"));
    };
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        if (!best || pos.coords.accuracy < best.coords.accuracy) best = pos;
        if (pos.coords.accuracy <= goodEnoughM) finish();
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED || !best) {
          navigator.geolocation.clearWatch(id);
          clearTimeout(timer);
          reject(err);
        }
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: ms },
    );
    const timer = setTimeout(finish, ms);
  });
}

/** Other spellings map providers and people use for Tamil Nadu districts (letters only, lower case). */
const DISTRICT_ALIASES: Record<string, string> = {
  kanniyakumari: "Kanyakumari", kanyakumari: "Kanyakumari", nagercoil: "Kanyakumari",
  thoothukkudi: "Thoothukudi", tuticorin: "Thoothukudi", tuticurin: "Thoothukudi",
  tiruchirapalli: "Tiruchirappalli", tiruchchirappalli: "Tiruchirappalli", trichy: "Tiruchirappalli", tiruchi: "Tiruchirappalli",
  villupuram: "Viluppuram", vilupuram: "Viluppuram", kanchipuram: "Kancheepuram", kanchi: "Kancheepuram",
  thenilgiris: "Nilgiris", nilgiri: "Nilgiris", ooty: "Nilgiris", tirupattur: "Tirupathur",
  thiruvallur: "Tiruvallur", thiruvarur: "Tiruvarur", thiruvannamalai: "Tiruvannamalai", tiruvanamalai: "Tiruvannamalai",
  thirunelveli: "Tirunelveli", nellai: "Tirunelveli", thirupur: "Tiruppur", tirupur: "Tiruppur",
  sivagangai: "Sivaganga", pudukottai: "Pudukkottai", ramnad: "Ramanathapuram", kodaikanal: "Dindigul",
  chengalpet: "Chengalpattu", chengalput: "Chengalpattu", madras: "Chennai", kovai: "Coimbatore",
  thanjavore: "Thanjavur", tanjore: "Thanjavur", mayavaram: "Mayiladuthurai", kallakkurichi: "Kallakurichi",
};

/** "Kanniyakumari district" / "Tuticorin" -> the picker's district name, or "" if none fits. */
export function matchDistrict(name: string): string {
  const key = name.toLowerCase().replace(/district/g, "").replace(/[^a-z]/g, "");
  if (!key) return "";
  return config.districts.find((d) => d.toLowerCase() === key) ?? DISTRICT_ALIASES[key] ?? "";
}

/** Picker search: districts whose name, or another spelling of it ("Tuticorin", "Trichy"), contains the query. */
export function searchDistricts(query: string): string[] {
  const q = query.toLowerCase().replace(/[^a-z]/g, "");
  if (!q) return [];
  const hits = new Set<string>(config.districts.filter((d) => d.toLowerCase().includes(q)));
  for (const [alias, d] of Object.entries(DISTRICT_ALIASES)) if (alias.includes(q)) hits.add(d);
  return config.districts.filter((d) => hits.has(d)); // keep A–Z order
}
