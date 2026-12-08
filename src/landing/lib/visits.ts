import { neon } from "@neondatabase/serverless";
import { cleanDbUrl } from "@/lib/db-url";
import { EVENTS, SECTIONS, type EventId, type SectionId } from "./analytics-shared";

/* Data layer for landing-page visit analytics (server only). Table `site_visits`, one row per
   page view, written by /api/track and summarised for /admin → Analytics. Anonymous: no name,
   phone or IP is stored. */

const TABLE = "site_visits";
const SECTION_IDS = SECTIONS.map((s) => s.id) as SectionId[];

export type VisitIn = {
  id: string;
  visitor: string;
  returning: boolean;
  path: string;
  mode: "owner" | "tenant";
  referrer: string;
  utm: Record<string, string>;
  fbclid: boolean;
  device: "mobile" | "tablet" | "desktop";
  activeMs: number;
  maxScroll: number;
  sections: Partial<Record<SectionId, number>>;
  reached: SectionId[];
  events: Partial<Record<EventId, number>>;
};

type Row = {
  startedAt: string;
  visitor: string;
  returning: boolean;
  mode: string;
  source: string;
  medium: string;
  campaign: string;
  referrer: string;
  device: string;
  activeMs: number;
  maxScroll: number;
  sections: Partial<Record<SectionId, number>>;
  reached: SectionId[];
  events: Partial<Record<EventId, number>>;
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
       id          UUID PRIMARY KEY,
       visitor_id  UUID NOT NULL,
       is_returning BOOLEAN NOT NULL DEFAULT false,
       started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
       last_seen   TIMESTAMPTZ NOT NULL DEFAULT now(),
       path        TEXT NOT NULL,
       mode        TEXT NOT NULL,
       source      TEXT NOT NULL,
       medium      TEXT NOT NULL,
       campaign    TEXT NOT NULL DEFAULT '',
       referrer    TEXT NOT NULL DEFAULT '',
       utm         JSONB NOT NULL DEFAULT '{}'::jsonb,
       device      TEXT NOT NULL,
       active_ms   INTEGER NOT NULL DEFAULT 0,
       max_scroll  SMALLINT NOT NULL DEFAULT 0,
       sections    JSONB NOT NULL DEFAULT '{}'::jsonb,
       reached     JSONB NOT NULL DEFAULT '[]'::jsonb,
       events      JSONB NOT NULL DEFAULT '{}'::jsonb
     )`,
  );
  await sql.query(`CREATE INDEX IF NOT EXISTS ${TABLE}_started_idx ON ${TABLE} (started_at)`);
  ready = true;
}

/* dev-only memory store (no DATABASE_URL locally) */
const g = globalThis as unknown as { __ifhMemVisits?: Map<string, Row> };
const mem = (g.__ifhMemVisits ??= new Map<string, Row>());

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const int = (v: unknown, max: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0;
};
const str = (v: unknown, max: number) => String(v ?? "").slice(0, max);

/** Untrusted beacon body -> clean visit, or null. */
export function parseVisit(body: unknown): VisitIn | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (!UUID.test(String(b.id)) || !UUID.test(String(b.visitor))) return null;
  const activeMs = int(b.activeMs, 4 * 3600_000);
  const sec = (b.sections ?? {}) as Record<string, unknown>;
  const ev = (b.events ?? {}) as Record<string, unknown>;
  const utmIn = (b.utm ?? {}) as Record<string, unknown>;
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) if (utmIn[k]) utm[k] = str(utmIn[k], 120);
  return {
    id: String(b.id),
    visitor: String(b.visitor),
    returning: b.returning === true,
    path: str(b.path, 120) || "/",
    mode: b.mode === "tenant" ? "tenant" : "owner",
    referrer: str(b.referrer, 120).toLowerCase(),
    utm,
    fbclid: b.fbclid === true,
    device: b.device === "mobile" || b.device === "tablet" ? b.device : "desktop",
    activeMs,
    maxScroll: int(b.maxScroll, 100),
    sections: Object.fromEntries(SECTION_IDS.filter((s) => sec[s]).map((s) => [s, int(sec[s], activeMs)])),
    reached: Array.isArray(b.reached) ? SECTION_IDS.filter((s) => (b.reached as unknown[]).includes(s)) : [],
    events: Object.fromEntries(EVENTS.filter((e) => ev[e]).map((e) => [e, int(ev[e], 50)])),
  };
}

/** Where the visit came from: campaign tags first, then the Facebook click id, then the referrer. */
export function classify(v: Pick<VisitIn, "utm" | "fbclid" | "referrer">): { source: string; medium: string; campaign: string } {
  const alias: Record<string, string> = { fb: "facebook", ig: "instagram", wa: "whatsapp", yt: "youtube" };
  const campaign = v.utm.utm_campaign ?? "";
  if (v.utm.utm_source) {
    const s = v.utm.utm_source.toLowerCase().trim();
    return { source: alias[s] ?? s, medium: (v.utm.utm_medium ?? "campaign").toLowerCase(), campaign };
  }
  if (v.fbclid) return { source: "facebook", medium: "paid", campaign };
  const r = v.referrer;
  if (!r) return { source: "direct", medium: "none", campaign };
  const known: [RegExp, string, string][] = [
    [/(^|\.)google\./, "google", "search"],
    [/(^|\.)bing\.com$/, "bing", "search"],
    [/(^|\.)(facebook\.com|fb\.com)$/, "facebook", "social"],
    [/(^|\.)instagram\.com$/, "instagram", "social"],
    [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp", "social"],
    [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "x", "social"],
    [/(^|\.)youtube\.com$/, "youtube", "social"],
    [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin", "social"],
    [/(^|\.)ifindhouse\.in$/, "ifindhouse app", "referral"],
  ];
  for (const [re, source, medium] of known) if (re.test(r)) return { source, medium, campaign };
  return { source: r.replace(/^www\./, ""), medium: "referral", campaign };
}

/** Save (or update: the beacon re-sends the whole visit) one page view. */
export async function saveVisit(v: VisitIn) {
  const { source, medium, campaign } = classify(v);
  const sql = db();
  if (!sql) {
    const prev = mem.get(v.id);
    mem.set(v.id, {
      startedAt: prev?.startedAt ?? new Date().toISOString(),
      visitor: v.visitor, returning: v.returning, mode: v.mode, source, medium, campaign, referrer: v.referrer,
      device: v.device, activeMs: Math.max(prev?.activeMs ?? 0, v.activeMs), maxScroll: Math.max(prev?.maxScroll ?? 0, v.maxScroll),
      sections: v.sections, reached: v.reached, events: v.events,
    });
    return;
  }
  await ensureTable(sql);
  await sql.query(
    `INSERT INTO ${TABLE} AS t (id, visitor_id, is_returning, path, mode, source, medium, campaign, referrer, utm, device,
                               active_ms, max_scroll, sections, reached, events)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $13, $14::jsonb, $15::jsonb, $16::jsonb)
     ON CONFLICT (id) DO UPDATE SET
       last_seen = now(),
       active_ms = GREATEST(t.active_ms, EXCLUDED.active_ms),
       max_scroll = GREATEST(t.max_scroll, EXCLUDED.max_scroll),
       sections = EXCLUDED.sections, reached = EXCLUDED.reached, events = EXCLUDED.events
     WHERE t.visitor_id = EXCLUDED.visitor_id`,
    [
      v.id, v.visitor, v.returning, v.path, v.mode, source, medium, campaign, v.referrer, JSON.stringify(v.utm), v.device,
      v.activeMs, v.maxScroll, JSON.stringify(v.sections), JSON.stringify(v.reached), JSON.stringify(v.events),
    ],
  );
}

async function rows(days: number): Promise<Row[]> {
  const since = Date.now() - days * 86_400_000;
  const sql = db();
  if (!sql) return [...mem.values()].filter((r) => +new Date(r.startedAt) >= since);
  await ensureTable(sql);
  const out = (await sql.query(
    `SELECT started_at, visitor_id, is_returning, mode, source, medium, campaign, referrer, device,
            active_ms, max_scroll, sections, reached, events
       FROM ${TABLE}
      WHERE started_at >= now() - make_interval(days => $1::int)
      ORDER BY started_at
      LIMIT 200000`,
    [days],
  )) as Record<string, unknown>[];
  return out.map((r) => ({
    startedAt: new Date(r.started_at as string).toISOString(),
    visitor: String(r.visitor_id), returning: Boolean(r.is_returning), mode: String(r.mode),
    source: String(r.source), medium: String(r.medium), campaign: String(r.campaign ?? ""), referrer: String(r.referrer ?? ""),
    device: String(r.device), activeMs: Number(r.active_ms), maxScroll: Number(r.max_scroll),
    sections: (r.sections ?? {}) as Row["sections"], reached: (r.reached ?? []) as SectionId[], events: (r.events ?? {}) as Row["events"],
  }));
}

/* ---------- summary for the admin ---------- */

const has = (r: Row, e: EventId) => (r.events[e] ?? 0) > 0;
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};
const istDay = (iso: string) => new Date(+new Date(iso) + 330 * 60_000).toISOString().slice(0, 10);

export type Summary = Awaited<ReturnType<typeof summarise>>;

/** Everything the Analytics tab shows, for the last `days` days. */
export async function summarise(days: number) {
  const all = await rows(days);
  const engaged = (r: Row) => r.activeMs >= 10_000;
  const posted = (r: Row) => has(r, "owner_done") || has(r, "tenant_done");

  const totals = {
    visits: all.length,
    visitors: new Set(all.map((r) => r.visitor)).size,
    returningVisits: all.filter((r) => r.returning).length,
    medianActiveMs: median(all.map((r) => r.activeMs)),
    avgActiveMs: avg(all.map((r) => r.activeMs)),
    bounced: all.filter((r) => !engaged(r)).length, // left within 10 active seconds
    avgScroll: avg(all.map((r) => r.maxScroll)),
    ownerPosts: all.filter((r) => has(r, "owner_done")).length,
    tenantPosts: all.filter((r) => has(r, "tenant_done")).length,
  };

  // Day by day (IST), including days with no visits.
  const daily: { day: string; visits: number; visitors: number; posts: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = istDay(new Date(Date.now() - i * 86_400_000).toISOString());
    const rs = all.filter((r) => istDay(r.startedAt) === day);
    daily.push({ day, visits: rs.length, visitors: new Set(rs.map((r) => r.visitor)).size, posts: rs.filter(posted).length });
  }

  // Sections: how many visits reached each one and how long they stayed on it.
  const sections = SECTION_IDS.map((id) => {
    const rs = all.filter((r) => r.reached.includes(id));
    const times = rs.map((r) => r.sections[id] ?? 0);
    return {
      id,
      reached: rs.length,
      reachedPct: all.length ? Math.round((rs.length / all.length) * 100) : 0,
      avgMs: avg(times),
      totalMs: times.reduce((a, b) => a + b, 0),
    };
  });

  // Funnels, owner and tenant (a visit counts once per step).
  const funnel = {
    owner: [
      { step: "Visited", n: all.length },
      { step: "Saw the owner form", n: all.filter((r) => r.reached.includes("owner_form")).length },
      { step: "Finished step 1", n: all.filter((r) => has(r, "owner_step1")).length },
      { step: "Posted (took a spot)", n: all.filter((r) => has(r, "owner_done")).length },
    ],
    tenant: [
      { step: "Visited", n: all.length },
      { step: "Switched to / landed on tenant", n: all.filter((r) => r.mode === "tenant" || has(r, "mode_tenant")).length },
      { step: "Finished step 1", n: all.filter((r) => has(r, "tenant_step1")).length },
      { step: "Posted requirement", n: all.filter((r) => has(r, "tenant_done")).length },
    ],
  };

  // Marketing: every source + campaign, with what those visitors went on to do.
  const bySource = new Map<string, Row[]>();
  for (const r of all) {
    const k = `${r.source}\u0000${r.medium}\u0000${r.campaign}`;
    bySource.set(k, [...(bySource.get(k) ?? []), r]);
  }
  const sources = [...bySource.entries()]
    .map(([k, rs]) => {
      const [source, medium, campaign] = k.split("\u0000");
      const posts = rs.filter(posted).length;
      return {
        source, medium, campaign,
        visits: rs.length,
        visitors: new Set(rs.map((r) => r.visitor)).size,
        medianActiveMs: median(rs.map((r) => r.activeMs)),
        bounceRate: Math.round((rs.filter((r) => !engaged(r)).length / rs.length) * 100),
        ctaClicks: rs.filter((r) => has(r, "cta_click")).length,
        ownerPosts: rs.filter((r) => has(r, "owner_done")).length,
        tenantPosts: rs.filter((r) => has(r, "tenant_done")).length,
        conversion: Math.round((posts / rs.length) * 1000) / 10,
      };
    })
    .sort((a, b) => b.visits - a.visits);

  const split = (key: (r: Row) => string) => {
    const m = new Map<string, number>();
    for (const r of all) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
    return [...m.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n);
  };
  const scrollDepth = [25, 50, 75, 100].map((p) => ({ pct: p, n: all.filter((r) => r.maxScroll >= p).length }));
  const events = EVENTS.map((e) => ({ id: e, visits: all.filter((r) => has(r, e)).length }));

  return { days, totals, daily, sections, funnel, sources, devices: split((r) => r.device), scrollDepth, events };
}
