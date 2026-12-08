import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { cleanDbUrl } from "@/lib/db-url";
import type { TenantReq } from "./validate";
import type { Tracking } from "./leads";

/* Data layer for tenant requirements (server only). Same Neon Postgres as owner sign-ups,
   table `tenant_requirements`. One row per phone number: posting again updates the requirement.
   Counts are shown in the admin only (not on the public page). */

const TABLE = "tenant_requirements";
export const TENANT_STATUSES = ["new", "contacted", "matched", "closed"] as const;
export type TenantStatus = (typeof TENANT_STATUSES)[number];

export type TenantRow = {
  token: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  phone: string;
  town: string;
  area: string | null;
  homeType: string | null; // older rows (before tenant type)
  tenantType: string | null;
  bhk: string;
  budgetRange: string | null;
  budget: number;
  moveWhen: string | null;
  moveIn: string | null;
  occupants: string | null;
  facilities: string[];
  notes: string | null;
  waConsent: boolean;
  status: TenantStatus;
  utm: Record<string, string>;
  fbclid?: string | null;
};

function db() {
  const url = process.env.DATABASE_URL;
  return url ? neon(cleanDbUrl(url)) : null;
}
type Sql = NonNullable<ReturnType<typeof db>>;

let ready = false;
async function ensureTable(sql: Sql) {
  if (ready) return;
  await sql.query(
    `CREATE TABLE IF NOT EXISTS ${TABLE} (
       id          BIGSERIAL PRIMARY KEY,
       token       UUID NOT NULL UNIQUE,
       created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
       updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
       name        TEXT NOT NULL,
       phone       TEXT NOT NULL UNIQUE,
       town        TEXT NOT NULL,
       area        TEXT,
       bhk         TEXT NOT NULL,
       budget      INTEGER NOT NULL,
       move_in     DATE NOT NULL,
       wa_consent  BOOLEAN NOT NULL DEFAULT false,
       utm         JSONB NOT NULL DEFAULT '{}'::jsonb,
       fbclid      TEXT,
       status      TEXT NOT NULL DEFAULT 'new'
     )`,
  );
  // Added 2026-12: what the tenant is looking for + the budget range they picked.
  await sql.query(`ALTER TABLE ${TABLE} ADD COLUMN IF NOT EXISTS home_type TEXT`);
  await sql.query(`ALTER TABLE ${TABLE} ADD COLUMN IF NOT EXISTS budget_range TEXT`);
  // Added 2026-12-04: full rental-requirements step; the exact date is only asked for "Specific date".
  await sql.query(`ALTER TABLE ${TABLE}
    ADD COLUMN IF NOT EXISTS tenant_type TEXT,
    ADD COLUMN IF NOT EXISTS move_when TEXT,
    ADD COLUMN IF NOT EXISTS occupants TEXT,
    ADD COLUMN IF NOT EXISTS facilities JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS notes TEXT`);
  await sql.query(`ALTER TABLE ${TABLE} ALTER COLUMN move_in DROP NOT NULL`);
  ready = true;
}

/* dev-only memory store (no DATABASE_URL locally) */
const g = globalThis as unknown as { __ifhMemTenants?: Map<string, TenantRow> };
const mem = (g.__ifhMemTenants ??= new Map<string, TenantRow>());
function noDb() {
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is not set");
}

/** Insert or update (same phone) — returns whether this phone had posted before. */
export async function saveTenantRequirement(d: TenantReq, t: Tracking): Promise<{ updated: boolean }> {
  const sql = db();
  if (!sql) {
    noDb();
    const prev = mem.get(d.phone);
    const now = new Date().toISOString();
    mem.set(d.phone, {
      token: prev?.token ?? randomUUID(),
      createdAt: prev?.createdAt ?? now,
      updatedAt: now,
      name: d.name,
      phone: d.phone,
      town: d.town,
      area: d.area || null,
      homeType: null,
      tenantType: d.tenantType || null,
      bhk: d.bhk,
      budgetRange: d.budgetRange || null,
      budget: d.budget ?? 0,
      moveWhen: d.moveWhen || null,
      moveIn: d.moveIn || null,
      occupants: d.occupants || null,
      facilities: d.facilities,
      notes: d.notes || null,
      waConsent: d.waConsent,
      status: prev?.status ?? "new",
      utm: t.utm,
      fbclid: t.fbclid,
    });
    return { updated: !!prev };
  }
  await ensureTable(sql);
  const rows = (await sql.query(
    `INSERT INTO ${TABLE} (token, name, phone, town, area, bhk, budget, move_in, wa_consent, utm, fbclid,
                           budget_range, tenant_type, move_when, occupants, facilities, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16::jsonb, $17)
     ON CONFLICT (phone) DO UPDATE SET
       name = EXCLUDED.name, town = EXCLUDED.town, area = EXCLUDED.area, bhk = EXCLUDED.bhk,
       budget = EXCLUDED.budget, move_in = EXCLUDED.move_in, wa_consent = EXCLUDED.wa_consent,
       budget_range = EXCLUDED.budget_range, tenant_type = EXCLUDED.tenant_type,
       move_when = EXCLUDED.move_when, occupants = EXCLUDED.occupants,
       facilities = EXCLUDED.facilities, notes = EXCLUDED.notes,
       updated_at = now()
     RETURNING (xmax <> 0) AS updated`,
    [
      randomUUID(), d.name, d.phone, d.town, d.area || null, d.bhk, d.budget ?? 0, d.moveIn || null, d.waConsent,
      JSON.stringify(t.utm), t.fbclid, d.budgetRange || null, d.tenantType || null, d.moveWhen || null,
      d.occupants || null, JSON.stringify(d.facilities), d.notes || null,
    ],
  )) as { updated: boolean }[];
  return { updated: !!rows[0]?.updated };
}

export async function listTenants(): Promise<TenantRow[]> {
  const sql = db();
  if (!sql) {
    noDb();
    return [...mem.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  await ensureTable(sql);
  const rows = (await sql.query(
    `SELECT token, created_at, updated_at, name, phone, town, area, bhk, budget, home_type, budget_range,
            to_char(move_in, 'YYYY-MM-DD') AS move_in, wa_consent, status, utm, fbclid,
            tenant_type, move_when, occupants, facilities, notes
       FROM ${TABLE} ORDER BY updated_at DESC LIMIT 2000`,
  )) as Record<string, unknown>[];
  return rows.map((r) => ({
    token: String(r.token),
    createdAt: new Date(r.created_at as string).toISOString(),
    updatedAt: new Date(r.updated_at as string).toISOString(),
    name: String(r.name),
    phone: String(r.phone),
    town: String(r.town),
    area: (r.area as string | null) ?? null,
    homeType: (r.home_type as string | null) ?? null,
    tenantType: (r.tenant_type as string | null) ?? null,
    bhk: String(r.bhk ?? ""),
    budgetRange: (r.budget_range as string | null) ?? null,
    budget: Number(r.budget),
    moveWhen: (r.move_when as string | null) ?? null,
    moveIn: (r.move_in as string | null) ?? null,
    occupants: (r.occupants as string | null) ?? null,
    facilities: Array.isArray(r.facilities) ? (r.facilities as string[]) : [],
    notes: (r.notes as string | null) ?? null,
    waConsent: Boolean(r.wa_consent),
    status: (TENANT_STATUSES as readonly string[]).includes(String(r.status)) ? (r.status as TenantStatus) : "new",
    utm: (r.utm as Record<string, string>) ?? {},
    fbclid: (r.fbclid as string | null) ?? null,
  }));
}

/** Admin: permanently remove a tenant requirement (test records). */
export async function deleteTenant(token: string): Promise<boolean> {
  const sql = db();
  if (!sql) {
    noDb();
    const key = [...mem.entries()].find(([, r]) => r.token === token)?.[0];
    return key !== undefined && mem.delete(key);
  }
  await ensureTable(sql);
  const rows = (await sql.query(`DELETE FROM ${TABLE} WHERE token = $1 RETURNING token`, [token])) as unknown[];
  return rows.length > 0;
}

export async function setTenantStatus(token: string, status: TenantStatus): Promise<boolean> {
  const sql = db();
  if (!sql) {
    noDb();
    const row = [...mem.values()].find((r) => r.token === token);
    if (!row) return false;
    row.status = status;
    return true;
  }
  await ensureTable(sql);
  const rows = (await sql.query(`UPDATE ${TABLE} SET status = $2, updated_at = now() WHERE token = $1 RETURNING token`, [token, status])) as unknown[];
  return rows.length > 0;
}
