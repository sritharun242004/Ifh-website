import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { cleanDbUrl } from "@/lib/db-url";
import { config } from "@/landing/config";
import type { Step1, Step2 } from "./validate";

/* Data layer for owner sign-ups (server only).
   Store: the project's existing Neon Postgres (DATABASE_URL), table `owner_signups`.
   - One row per phone number (UNIQUE). Signing up again updates the row; it never takes a second seat.
   - Step 1 saves a partial lead immediately. A seat is taken only when step 2 completes.
   - `position` is the order of completion; seats taken = completed rows.
   - The client only ever holds `token` (random UUID), never the numeric id.

   Local dev without DATABASE_URL: an in-memory store with the same rules, so the page can be
   exercised end to end. Disabled in production, where a missing DATABASE_URL is an error. */

export type Seats = { total: number; taken: number };
export type Tracking = { utm: Record<string, string>; fbclid: string | null };

const TABLE = "owner_signups";

function db() {
  const url = process.env.DATABASE_URL;
  return url ? neon(cleanDbUrl(url)) : null;
}
type Sql = NonNullable<ReturnType<typeof db>>;

function noDb(): never | void {
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is not set");
}

let ready = false;
async function ensureTable(sql: Sql) {
  if (ready) return;
  await sql.query(
    `CREATE TABLE IF NOT EXISTS ${TABLE} (
       id            BIGSERIAL PRIMARY KEY,
       token         UUID NOT NULL UNIQUE,
       created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
       updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
       name          TEXT NOT NULL,
       phone         TEXT NOT NULL UNIQUE,
       town          TEXT NOT NULL,
       location_text TEXT,
       lat           DOUBLE PRECISION,
       lng           DOUBLE PRECISION,
       availability  TEXT,
       photo_urls    JSONB NOT NULL DEFAULT '[]'::jsonb,
       photo_count   INTEGER NOT NULL DEFAULT 0,
       wa_consent    BOOLEAN NOT NULL DEFAULT false,
       wa_sent_at    TIMESTAMPTZ,
       utm           JSONB NOT NULL DEFAULT '{}'::jsonb,
       fbclid        TEXT,
       lead_event_id TEXT,
       completed_at  TIMESTAMPTZ,
       position      INTEGER UNIQUE,
       status        TEXT NOT NULL DEFAULT 'new'
     )`,
  );
  // Board stage column, added safely for any table that predates it.
  await sql.query(`ALTER TABLE ${TABLE} ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new'`);
  // Added 2026-12: what kind of place the owner is renting out (House / Apartment / Villa / Office space).
  await sql.query(`ALTER TABLE ${TABLE} ADD COLUMN IF NOT EXISTS home_type TEXT`);
  // Added 2026-12-04: full property-information step.
  await sql.query(`ALTER TABLE ${TABLE}
    ADD COLUMN IF NOT EXISTS configuration TEXT,
    ADD COLUMN IF NOT EXISTS rent_range TEXT,
    ADD COLUMN IF NOT EXISTS available_date DATE,
    ADD COLUMN IF NOT EXISTS tenant_types JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS property_count TEXT,
    ADD COLUMN IF NOT EXISTS notes TEXT`);
  await sql.query(`ALTER TABLE ${TABLE} ADD COLUMN IF NOT EXISTS geo_address TEXT, ADD COLUMN IF NOT EXISTS geo_accuracy_m INTEGER`);
  ready = true;
}

/* ---------- dev-only memory store ---------- */
type MemLead = Step1 & Partial<Step2> & Tracking & { token: string; position: number | null; locationText?: string; photoUrls?: string[] };
const g = globalThis as unknown as { __ifhMemLeads?: Map<string, MemLead> };
const mem = (g.__ifhMemLeads ??= new Map<string, MemLead>()); // keyed by phone

/** Real seat count: completed sign-ups in the store. `total` comes from config. */
export async function getSeats(): Promise<Seats & { source: "db" | "memory" }> {
  const total = config.seatTotal;
  const sql = db();
  if (!sql) {
    noDb();
    return { total, taken: [...mem.values()].filter((l) => l.position !== null).length, source: "memory" };
  }
  await ensureTable(sql);
  const rows = (await sql.query(
    `SELECT count(*)::int AS taken FROM ${TABLE} WHERE completed_at IS NOT NULL`,
  )) as { taken: number }[];
  return { total, taken: rows[0]?.taken ?? 0, source: "db" };
}

/** Step 1: save (or refresh) the lead right away so it is kept even if the owner drops off. */
export async function savePartialLead(step1: Step1, tracking: Tracking): Promise<{ leadId: string }> {
  const sql = db();
  if (!sql) {
    noDb();
    const existing = mem.get(step1.phone);
    const lead: MemLead = existing
      ? existing.position !== null
        ? existing // completed: never modified from the public form
        : { ...existing, ...step1 }
      : { ...step1, locationText: step1.area, ...tracking, token: randomUUID(), position: null };
    mem.set(step1.phone, lead);
    return { leadId: lead.token };
  }
  await ensureTable(sql);
  // Same phone = same lead. Phones are not verified (no OTP), so a COMPLETED sign-up is never
  // modified from the public form: re-submitting returns the same seat but changes nothing.
  // An unfinished (step-1 only) lead may be refreshed with the latest name/town.
  const rows = (await sql.query(
    `INSERT INTO ${TABLE} AS t (token, name, phone, town, utm, fbclid, location_text)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)
     ON CONFLICT (phone) DO UPDATE
       SET name = CASE WHEN t.completed_at IS NULL THEN EXCLUDED.name ELSE t.name END,
           town = CASE WHEN t.completed_at IS NULL THEN EXCLUDED.town ELSE t.town END,
           location_text = CASE WHEN t.completed_at IS NULL THEN EXCLUDED.location_text ELSE t.location_text END,
           updated_at = CASE WHEN t.completed_at IS NULL THEN now() ELSE t.updated_at END
     RETURNING token`,
    [randomUUID(), step1.name, step1.phone, step1.town, JSON.stringify(tracking.utm), tracking.fbclid, step1.area],
  )) as { token: string }[];
  return { leadId: rows[0].token };
}

export type Completed = { position: number; name: string; phone: string; alreadyCompleted: boolean };

/** Step 2: complete the lead and give it a seat number (once). Returns null for an unknown leadId. */
export async function completeLead(
  leadId: string,
  step2: Step2,
  photoUrls: string[],
  leadEventId: string | null,
): Promise<Completed | null> {
  const sql = db();
  if (!sql) {
    noDb();
    const lead = [...mem.values()].find((l) => l.token === leadId);
    if (!lead) return null;
    const alreadyCompleted = lead.position !== null;
    if (alreadyCompleted) return { position: lead.position!, name: lead.name, phone: lead.phone, alreadyCompleted };
    Object.assign(lead, step2, { photoUrls });
    lead.position = [...mem.values()].filter((l) => l.position !== null).length + 1;
    return { position: lead.position!, name: lead.name, phone: lead.phone, alreadyCompleted };
  }
  await ensureTable(sql);
  const params = [
    leadId,
    step2.lat,
    step2.lng,
    step2.availability,
    JSON.stringify(photoUrls),
    step2.photoCount,
    step2.waConsent,
    leadEventId,
    step2.propertyType || null,
    step2.configuration || null,
    step2.rentRange || null,
    step2.availableDate || null,
    JSON.stringify(step2.tenantTypes),
    step2.propertyCount || null,
    step2.notes || null,
    step2.geoAddress || null,
    step2.geoAccuracy == null ? null : Math.round(step2.geoAccuracy),
  ];
  // location_text (the area) was saved in step 1.
  const update = `lat = $2, lng = $3, availability = $4, photo_urls = $5::jsonb,
                  photo_count = $6, wa_consent = $7, lead_event_id = COALESCE(lead_event_id, $8),
                  home_type = $9, configuration = $10, rent_range = $11, available_date = $12,
                  tenant_types = $13::jsonb, property_count = $14, notes = $15, geo_address = $16, geo_accuracy_m = $17, updated_at = now()`;

  // Two people finishing at the same instant can compute the same next position; the UNIQUE
  // constraint rejects one of them, which then simply retries with the next number.
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const rows = (await sql.query(
        `UPDATE ${TABLE}
            SET ${update},
                completed_at = now(),
                position = (SELECT COALESCE(MAX(position), 0) + 1 FROM ${TABLE})
          WHERE token = $1 AND completed_at IS NULL
          RETURNING position, name, phone`,
        params,
      )) as { position: number; name: string; phone: string }[];
      if (rows[0]) return { ...rows[0], alreadyCompleted: false };
      break;
    } catch (err) {
      if ((err as { code?: string }).code !== "23505" || attempt === 3) throw err;
    }
  }
  // Already completed earlier (same phone signed up again): read-only, return the same seat.
  const rows = (await sql.query(`SELECT position, name, phone FROM ${TABLE} WHERE token = $1`, [
    leadId,
  ])) as { position: number | null; name: string; phone: string }[];
  if (!rows[0] || rows[0].position === null) return null;
  return { position: rows[0].position, name: rows[0].name, phone: rows[0].phone, alreadyCompleted: true };
}

/** Mark that the WhatsApp confirmation went out (best effort). */
export async function markWhatsAppSent(leadId: string) {
  const sql = db();
  if (!sql) return;
  await sql.query(`UPDATE ${TABLE} SET wa_sent_at = now() WHERE token = $1`, [leadId]);
}

/* ---------- admin: lead board ---------- */
export type LeadStatus = "new" | "contacted" | "converted" | "lost";
export const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "converted", "lost"];
export type AdminLead = {
  token: string;
  name: string;
  phone: string;
  town: string;
  homeType: string | null;
  locationText: string | null;
  geoAddress: string | null;
  geoAccuracy: number | null;
  lat: number | null;
  lng: number | null;
  availability: string | null;
  configuration: string | null;
  rentRange: string | null;
  availableDate: string | null;
  tenantTypes: string[];
  propertyCount: string | null;
  notes: string | null;
  photoUrls: string[];
  photoCount: number;
  waConsent: boolean;
  utm: Record<string, string>;
  fbclid: string | null;
  position: number | null;
  status: LeadStatus;
  completed: boolean;
  createdAt: string;
};

const asObj = (v: unknown): Record<string, string> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, string>) : {};
const asArr = (v: unknown): string[] => (Array.isArray(v) ? (v as string[]) : []);

/** Every sign-up for the admin board, newest first — full detail per lead. */
export async function listLeads(): Promise<AdminLead[]> {
  const sql = db();
  if (!sql) {
    return [...mem.values()].map((l) => ({
      token: l.token, name: l.name, phone: l.phone, town: l.town, homeType: l.propertyType || null,
      locationText: l.locationText ?? null, geoAddress: l.geoAddress || null, geoAccuracy: l.geoAccuracy ?? null, lat: l.lat ?? null, lng: l.lng ?? null,
      availability: l.availability || null, configuration: l.configuration || null, rentRange: l.rentRange || null,
      availableDate: l.availableDate || null, tenantTypes: l.tenantTypes ?? [], propertyCount: l.propertyCount || null,
      notes: l.notes || null, photoUrls: l.photoUrls ?? [], photoCount: l.photoCount ?? 0,
      waConsent: Boolean(l.waConsent), utm: l.utm ?? {}, fbclid: l.fbclid ?? null,
      position: l.position, status: ((l as { status?: LeadStatus }).status ?? "new"),
      completed: l.position !== null, createdAt: new Date().toISOString(),
    }));
  }
  await ensureTable(sql);
  const rows = (await sql.query(
    `SELECT token, name, phone, town, home_type, location_text, geo_address, geo_accuracy_m, lat, lng, availability,
            configuration, rent_range, to_char(available_date, 'YYYY-MM-DD') AS available_date,
            tenant_types, property_count, notes, photo_urls, photo_count, wa_consent, utm, fbclid, position,
            status, completed_at, created_at
       FROM ${TABLE}
      ORDER BY created_at DESC`,
  )) as Record<string, unknown>[];
  return rows.map((r) => ({
    token: String(r.token), name: String(r.name), phone: String(r.phone), town: String(r.town),
    homeType: (r.home_type as string | null) ?? null,
    locationText: (r.location_text as string | null) ?? null,
    geoAddress: (r.geo_address as string | null) ?? null,
    geoAccuracy: r.geo_accuracy_m == null ? null : Number(r.geo_accuracy_m),
    lat: r.lat == null ? null : Number(r.lat),
    lng: r.lng == null ? null : Number(r.lng),
    availability: (r.availability as string | null) ?? null,
    configuration: (r.configuration as string | null) ?? null,
    rentRange: (r.rent_range as string | null) ?? null,
    availableDate: (r.available_date as string | null) ?? null,
    tenantTypes: asArr(r.tenant_types),
    propertyCount: (r.property_count as string | null) ?? null,
    notes: (r.notes as string | null) ?? null,
    photoUrls: asArr(r.photo_urls),
    photoCount: Number(r.photo_count ?? 0),
    waConsent: Boolean(r.wa_consent),
    utm: asObj(r.utm),
    fbclid: (r.fbclid as string | null) ?? null,
    position: r.position == null ? null : Number(r.position),
    status: (String(r.status || "new") as LeadStatus),
    completed: r.completed_at != null,
    createdAt: new Date(r.created_at as string).toISOString(),
  }));
}

/** Move a lead to a different board column. Returns false if the token is unknown. */
/** Admin: permanently remove an owner sign-up (test records). Frees its spot in the counter. */
export async function deleteLead(token: string): Promise<boolean> {
  const sql = db();
  if (!sql) {
    const key = [...mem.entries()].find(([, l]) => l.token === token)?.[0];
    return key !== undefined && mem.delete(key);
  }
  await ensureTable(sql);
  const rows = (await sql.query(`DELETE FROM ${TABLE} WHERE token = $1 RETURNING token`, [token])) as unknown[];
  return rows.length > 0;
}

export async function setLeadStatus(token: string, status: LeadStatus): Promise<boolean> {
  const sql = db();
  if (!sql) {
    const lead = [...mem.values()].find((l) => l.token === token);
    if (lead) (lead as { status?: LeadStatus }).status = status;
    return !!lead;
  }
  await ensureTable(sql);
  const rows = (await sql.query(
    `UPDATE ${TABLE} SET status = $2, updated_at = now() WHERE token = $1 RETURNING token`,
    [token, status],
  )) as unknown[];
  return rows.length > 0;
}
