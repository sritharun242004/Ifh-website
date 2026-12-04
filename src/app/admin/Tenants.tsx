"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";

type Status = "new" | "contacted" | "matched" | "closed";
type Tenant = {
  token: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  phone: string;
  town: string;
  area: string | null;
  homeType: string | null; // older rows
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
  utm?: Record<string, string>;
  fbclid?: string | null;
  status: Status;
};

const STATUSES: { value: Status; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "matched", label: "Matched" },
  { value: "closed", label: "Closed" },
];
const BHKS = ["All", "1 RK", "1 BHK", "2 BHK", "3 BHK", "4+ BHK", "Shared accommodation"] as const;

/** Where the tenant came from: ad campaign (utm) and/or a Facebook ad click. */
const sourceText = (r: { utm?: Record<string, string>; fbclid?: string | null }) =>
  [r.utm?.utm_source, r.utm?.utm_campaign, r.fbclid ? "Facebook ad" : ""].filter(Boolean).join(" · ");
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
/** Range the tenant picked; older rows (before ranges) show their typed amount. */
const budgetText = (r: { budgetRange: string | null; budget: number }) => r.budgetRange ?? inr(r.budget);
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const moveDay = (ymd: string) => new Date(`${ymd}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
/** "Within 15 days", or the exact date when they picked one (older rows: just the date). */
const moveText = (r: { moveWhen: string | null; moveIn: string | null }) =>
  r.moveWhen && r.moveWhen !== "Specific date" ? r.moveWhen : r.moveIn ? moveDay(r.moveIn) : "—";
/** Tenant type (older rows: the home type they picked). */
const whoText = (r: { tenantType: string | null; homeType: string | null }) => r.tenantType ?? r.homeType ?? "—";

/** Tenant requirements from the landing page's tenant mode. Counts live here only (not public). */
export default function Tenants() {
  const [rows, setRows] = useState<Tenant[] | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [town, setTown] = useState("All");
  const [bhk, setBhk] = useState<(typeof BHKS)[number]>("All");

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/tenants", { cache: "no-store" });
      if (res.status === 401) return location.reload();
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { tenants: Tenant[] };
      setRows(data.tenants);
      setError("");
    } catch {
      setError("Couldn't load tenants. Try Refresh.");
    } finally {
      setRefreshing(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const byTown = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows ?? []) m.set(r.town, (m.get(r.town) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? []).filter(
      (r) =>
        (town === "All" || r.town === town) &&
        (bhk === "All" || r.bhk === bhk) &&
        (!q || [r.name, r.phone, r.town, r.area ?? ""].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, town, bhk, query]);

  const setStatus = async (token: string, status: Status) => {
    const prev = rows;
    setRows((rs) => rs?.map((r) => (r.token === token ? { ...r, status } : r)) ?? null);
    const res = await fetch("/api/admin/tenants", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, status }),
    }).catch(() => null);
    if (!res || !res.ok) {
      setRows(prev);
      setError("Couldn't save the status. Try again.");
    }
  };

  const exportCsv = () => {
    const head = ["Received", "Name", "Phone", "Town", "Area", "Tenant type", "Looking for", "Budget", "Move-in", "Occupants", "Nearby facilities", "Other requirements", "WhatsApp OK", "Status", "Source"];
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = visible.map((r) =>
      [r.updatedAt.slice(0, 10), r.name, `+91${r.phone}`, r.town, r.area ?? "", whoText(r), r.bhk, budgetText(r), moveText(r), r.occupants ?? "", r.facilities.join("; "), r.notes ?? "", r.waConsent ? "yes" : "no", r.status, sourceText(r)].map(esc).join(","),
    );
    const blob = new Blob([[head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tenant-requirements-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>Tenant requirements</h1>
          <p>
            {rows ? `${rows.length} tenant${rows.length === 1 ? "" : "s"} · ${byTown.length} town${byTown.length === 1 ? "" : "s"} · ` : ""}
            From the landing page&rsquo;s tenant mode. One row per phone; reposting updates it.
          </p>
        </div>
        <div className="boardTools">
          <label className="searchWrap">
            <Search size={15} />
            <input
              className="input"
              style={{ paddingLeft: 32, height: 36 }}
              placeholder="Search name, phone, area"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search tenants"
            />
          </label>
          <div className="segmented" role="group" aria-label="House type">
            {BHKS.map((b) => (
              <button key={b} className={bhk === b ? "on" : ""} onClick={() => setBhk(b)} aria-pressed={bhk === b}>
                {b}
              </button>
            ))}
          </div>
          <button className="btn small" onClick={exportCsv} disabled={!visible.length}>
            <Download size={14} />
            CSV
          </button>
          <button className="btn small" onClick={load} disabled={refreshing} aria-label="Refresh">
            <RefreshCw size={14} style={refreshing ? { animation: "spin 0.8s linear infinite" } : undefined} />
            Refresh
          </button>
        </div>
      </div>

      {byTown.length > 0 && (
        <div className="townCounts" role="group" aria-label="Tenants by town">
          <button className={town === "All" ? "on" : ""} onClick={() => setTown("All")} aria-pressed={town === "All"}>
            All towns <b>{rows?.length ?? 0}</b>
          </button>
          {byTown.map(([t, n]) => (
            <button key={t} className={town === t ? "on" : ""} onClick={() => setTown(t)} aria-pressed={town === t}>
              {t} <b>{n}</b>
            </button>
          ))}
        </div>
      )}

      {error && <p className="admin__err">{error}</p>}

      {!rows ? (
        <div className="skeleton" style={{ height: 240, borderRadius: 16 }} />
      ) : visible.length === 0 ? (
        <p className="empty">{rows.length === 0 ? "No tenant requirements yet." : "No tenants match these filters."}</p>
      ) : (
        <div className="tableWrap">
          <table className="tTable">
            <thead>
              <tr>
                <th>Received</th>
                <th>Tenant</th>
                <th>Town / area</th>
                <th>Requirement</th>
                <th>Budget</th>
                <th>Move-in</th>
                <th>Details</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.token}>
                  <td className="muted">
                    {day(r.updatedAt)}
                    {sourceText(r) && <div className="tSource">{sourceText(r)}</div>}
                  </td>
                  <td>
                    <strong>{r.name}</strong>
                    <div className="tContact">
                      <a href={`tel:+91${r.phone}`}>+91 {r.phone}</a>
                      {r.waConsent ? (
                        <a href={`https://wa.me/91${r.phone}`} target="_blank" rel="noopener noreferrer">
                          WhatsApp ✓
                        </a>
                      ) : (
                        <span className="muted">No WhatsApp updates</span>
                      )}
                    </div>
                  </td>
                  <td>
                    {r.town}
                    {r.area && <div className="muted">{r.area}</div>}
                  </td>
                  <td>
                    {whoText(r)}
                    {(r.bhk || r.occupants) && (
                      <div className="muted">
                        {[r.bhk, r.occupants ? `${r.occupants} occupant${r.occupants === "1" ? "" : "s"}` : ""].filter(Boolean).join(" · ")}
                      </div>
                    )}
                  </td>
                  <td className="tNum">{budgetText(r)}</td>
                  <td>{moveText(r)}</td>
                  <td className="tDetails">
                    {r.facilities.length > 0 && <div>Near: {r.facilities.join(", ")}</div>}
                    {r.notes && <div className="muted">{r.notes}</div>}
                    {!r.facilities.length && !r.notes && <span className="muted">—</span>}
                  </td>
                  <td>
                    <select
                      className="input tStatus"
                      value={r.status}
                      onChange={(e) => setStatus(r.token, e.target.value as Status)}
                      aria-label={`Status for ${r.name}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
