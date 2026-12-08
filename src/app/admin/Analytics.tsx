"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { Summary } from "@/landing/lib/visits";

const RANGES = [
  [1, "Today"],
  [7, "7 days"],
  [30, "30 days"],
  [90, "90 days"],
] as const;

const SECTION_LABEL: Record<string, string> = {
  hero: "Top of page (hero)",
  zero: "₹0 broker reveal",
  categories: "Property categories",
  owner_form: "Owner form",
  tenant_form: "Tenant form",
  footer: "Footer",
};
const EVENT_LABEL: Record<string, string> = {
  cta_click: "Clicked a Post button",
  mode_tenant: "Switched to tenant",
  owner_step1: "Owner finished step 1",
  owner_done: "Owner posted",
  tenant_step1: "Tenant finished step 1",
  tenant_done: "Tenant posted",
  location_used: "Used my location",
  whatsapp_click: "Clicked WhatsApp",
};

const n = (x: number) => x.toLocaleString("en-IN");
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
/** 75000 -> "1m 15s", 8000 -> "8s" */
const dur = (ms: number) => {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
};
const dayLabel = (ymd: string) => new Date(`${ymd}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Anonymous landing-page analytics: visits, sections, funnels, marketing sources. */
export default function Analytics() {
  const [days, setDays] = useState<number>(7);
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (d: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?days=${d}`, { cache: "no-store" });
      if (res.status === 401) return location.reload();
      if (!res.ok) throw new Error();
      setData((await res.json()) as Summary);
      setError("");
    } catch {
      setError("Couldn't load analytics. Try Refresh.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load(days);
  }, [days, load]);

  const t = data?.totals;
  const posts = t ? t.ownerPosts + t.tenantPosts : 0;

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>Visitor analytics</h1>
          <p>Anonymous: no names or numbers. A visit is one page view of www.ifindhouse.in; time counts only while the visitor is active.</p>
        </div>
        <div className="boardTools">
          <div className="segmented" role="group" aria-label="Date range">
            {RANGES.map(([d, label]) => (
              <button key={d} className={days === d ? "on" : ""} onClick={() => setDays(d)} aria-pressed={days === d}>
                {label}
              </button>
            ))}
          </div>
          <button className="btn small" onClick={() => load(days)} disabled={loading} aria-label="Refresh">
            <RefreshCw size={14} style={loading ? { animation: "spin 0.8s linear infinite" } : undefined} />
            Refresh
          </button>
        </div>
      </div>

      {error && <p className="admin__err">{error}</p>}

      {!data || !t ? (
        <div className="anGrid" aria-busy="true">
          <span className="skeleton" style={{ height: 92, borderRadius: 16, gridColumn: "1 / -1" }} />
          <span className="skeleton" style={{ height: 240, borderRadius: 16, gridColumn: "1 / -1" }} />
          <span className="skeleton" style={{ height: 260, borderRadius: 16 }} />
          <span className="skeleton" style={{ height: 260, borderRadius: 16 }} />
        </div>
      ) : (
        <div className="anGrid" style={loading ? { opacity: 0.6 } : undefined}>
          <dl className="statStrip" style={{ gridColumn: "1 / -1" }}>
            <Stat label="Visits" value={n(t.visits)} sub={`${n(t.returningVisits)} from returning visitors`} />
            <Stat label="Unique visitors" value={n(t.visitors)} />
            <Stat label="Typical time on page" value={dur(t.medianActiveMs)} sub={`Average ${dur(t.avgActiveMs)}`} />
            <Stat label="Left within 10 s" value={`${pct(t.bounced, t.visits)}%`} sub={`${n(t.bounced)} visits`} />
            <Stat label="Owner posts" value={n(t.ownerPosts)} />
            <Stat label="Tenant posts" value={n(t.tenantPosts)} />
            <Stat label="Visits that posted" value={`${t.visits ? ((posts / t.visits) * 100).toFixed(1) : "0.0"}%`} />
          </dl>

          {t.visits === 0 ? (
            <p className="panel empty" style={{ gridColumn: "1 / -1" }}>
              No visits recorded in this period yet. Visits are counted from the moment this version went live.
            </p>
          ) : (
            <>
              <section className="panel" style={{ gridColumn: "1 / -1" }} aria-labelledby="an-daily">
                <h2 id="an-daily">Visits per day</h2>
                <DailyBars daily={data.daily} />
              </section>

              <section className="panel" aria-labelledby="an-sections">
                <h2 id="an-sections">Sections</h2>
                <p className="panelNote">How many visits reached each part of the page, and how long they stayed on it.</p>
                <table className="anTable">
                  <thead>
                    <tr>
                      <th>Section</th>
                      <th>Reached</th>
                      <th className="r">Avg. time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sections.map((s) => (
                      <tr key={s.id}>
                        <td>{SECTION_LABEL[s.id] ?? s.id}</td>
                        <td>
                          <Meter value={s.reachedPct} label={`${s.reachedPct}%`} title={`${n(s.reached)} of ${n(t.visits)} visits`} />
                        </td>
                        <td className="r tNum">{s.reached ? dur(s.avgMs) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section className="panel" aria-labelledby="an-funnel">
                <h2 id="an-funnel">Funnels</h2>
                <p className="panelNote">Each step as a share of all visits; the small figure is the drop from the step before.</p>
                <Funnel title="Owners" steps={data.funnel.owner} />
                <Funnel title="Tenants" steps={data.funnel.tenant} />
              </section>

              <section className="panel" style={{ gridColumn: "1 / -1" }} aria-labelledby="an-sources">
                <h2 id="an-sources">Where visitors come from</h2>
                <p className="panelNote">
                  From campaign links (utm_source / utm_campaign), Facebook ad clicks, or the site that linked here. &ldquo;Direct&rdquo; is
                  typed URLs, WhatsApp chats and apps that hide the link.
                </p>
                <div className="tableWrap">
                  <table className="tTable">
                    <thead>
                      <tr>
                        <th>Source</th>
                        <th>Campaign</th>
                        <th className="r">Visits</th>
                        <th className="r">Visitors</th>
                        <th className="r">Typical time</th>
                        <th className="r">Left in 10 s</th>
                        <th className="r">Clicked Post</th>
                        <th className="r">Owner posts</th>
                        <th className="r">Tenant posts</th>
                        <th className="r">Posted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.sources.map((s) => (
                        <tr key={`${s.source}|${s.medium}|${s.campaign}`}>
                          <td>
                            <strong style={{ textTransform: "capitalize" }}>{s.source}</strong>
                            <div className="muted">{s.medium}</div>
                          </td>
                          <td>{s.campaign || <span className="muted">—</span>}</td>
                          <td className="r tNum">{n(s.visits)}</td>
                          <td className="r tNum">{n(s.visitors)}</td>
                          <td className="r tNum">{dur(s.medianActiveMs)}</td>
                          <td className="r tNum">{s.bounceRate}%</td>
                          <td className="r tNum">{n(s.ctaClicks)}</td>
                          <td className="r tNum">{n(s.ownerPosts)}</td>
                          <td className="r tNum">{n(s.tenantPosts)}</td>
                          <td className="r tNum">
                            <b>{s.conversion}%</b>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="panel" aria-labelledby="an-actions">
                <h2 id="an-actions">Actions</h2>
                <p className="panelNote">Visits that did each at least once.</p>
                <table className="anTable">
                  <tbody>
                    {data.events.map((e) => (
                      <tr key={e.id}>
                        <td>{EVENT_LABEL[e.id] ?? e.id}</td>
                        <td>
                          <Meter value={pct(e.visits, t.visits)} label={n(e.visits)} title={`${pct(e.visits, t.visits)}% of visits`} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section className="panel" aria-labelledby="an-devices">
                <h2 id="an-devices">Devices and scrolling</h2>
                <p className="panelNote">Share of visits by screen size.</p>
                <table className="anTable">
                  <tbody>
                    {data.devices.map((d) => (
                      <tr key={d.name}>
                        <td style={{ textTransform: "capitalize" }}>{d.name}</td>
                        <td>
                          <Meter value={pct(d.n, t.visits)} label={`${pct(d.n, t.visits)}%`} title={`${n(d.n)} visits`} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="panelNote" style={{ marginTop: 18 }}>How far down the page visitors scrolled.</p>
                <table className="anTable">
                  <tbody>
                    {data.scrollDepth.map((s) => (
                      <tr key={s.pct}>
                        <td>{s.pct === 100 ? "To the end" : `${s.pct}% or more`}</td>
                        <td>
                          <Meter value={pct(s.n, t.visits)} label={`${pct(s.n, t.visits)}%`} title={`${n(s.n)} visits`} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}
        </div>
      )}
    </>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {value}
        {sub && <small>{sub}</small>}
      </dd>
    </div>
  );
}

/** A 0–100 bar with its figure beside it; the full count is in the tooltip. */
function Meter({ value, label, title }: { value: number; label: string; title: string }) {
  return (
    <div className="meter" title={title}>
      <span className="meterTrack">
        <span className="meterFill" style={{ width: `${Math.max(value, value > 0 ? 2 : 0)}%` }} />
      </span>
      <span className="meterVal tNum">{label}</span>
    </div>
  );
}

function Funnel({ title, steps }: { title: string; steps: { step: string; n: number }[] }) {
  const top = steps[0]?.n || 0;
  return (
    <div className="funnel">
      <h3>{title}</h3>
      {steps.map((s, i) => (
        <div className="funnelRow" key={s.step}>
          <span className="funnelStep">{s.step}</span>
          <Meter value={pct(s.n, top)} label={n(s.n)} title={`${pct(s.n, top)}% of visits`} />
          <span className="funnelDrop tNum">{i === 0 ? "" : `${pct(s.n, steps[i - 1].n)}%`}</span>
        </div>
      ))}
    </div>
  );
}

/** One bar per day (visits). Hover or focus a bar for visitors and posts that day. */
function DailyBars({ daily }: { daily: Summary["daily"] }) {
  const max = Math.max(1, ...daily.map((d) => d.visits));
  const every = daily.length > 31 ? 7 : daily.length > 10 ? 3 : 1; // which days get an axis label
  return (
    <div className="daily" role="list" aria-label="Visits per day">
      <span className="dailyMax tNum" aria-hidden="true">
        {n(max)}
      </span>
      {daily.map((d, i) => {
        const tip = `${dayLabel(d.day)}: ${n(d.visits)} visits · ${n(d.visitors)} visitors · ${n(d.posts)} posted`;
        return (
          <div className="dailyCol" key={d.day} role="listitem" tabIndex={0} aria-label={tip} data-tip={tip}>
            <span className="dailyBar" style={{ height: `${(d.visits / max) * 100}%` }} />
            <span className="dailyDay">{i % every === 0 || i === daily.length - 1 ? dayLabel(d.day) : ""}</span>
          </div>
        );
      })}
    </div>
  );
}
