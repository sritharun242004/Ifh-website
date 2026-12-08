/* Tenant requirement shape + display helpers, shared by the tenant board, list and drawer. */

export type TenantStatus = "new" | "contacted" | "matched" | "closed";
export type Tenant = {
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
  status: TenantStatus;
};

export const TENANT_STAGES: { id: TenantStatus; label: string; color: string; soft: string }[] = [
  { id: "new", label: "New", color: "#2563eb", soft: "#e8f0fe" },
  { id: "contacted", label: "Contacted", color: "#d97706", soft: "#fdf1e3" },
  { id: "matched", label: "Matched", color: "#16a34a", soft: "#e7f6ec" },
  { id: "closed", label: "Closed", color: "#64748b", soft: "#eef1f4" },
];
export const tenantStage = (id: TenantStatus) => TENANT_STAGES.find((s) => s.id === id) ?? TENANT_STAGES[0];

/** Where the tenant came from: ad campaign (utm) and/or a Facebook ad click. */
export const sourceText = (r: { utm?: Record<string, string>; fbclid?: string | null }) =>
  [r.utm?.utm_source, r.utm?.utm_campaign, r.fbclid ? "Facebook ad" : ""].filter(Boolean).join(" · ");
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
/** Range the tenant picked; older rows (before ranges) show their typed amount. */
export const budgetText = (r: { budgetRange: string | null; budget: number }) => r.budgetRange ?? inr(r.budget);
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const moveDay = (ymd: string) =>
  new Date(`${ymd}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
/** "Within 15 days", or the exact date when they picked one (older rows: just the date). */
export const moveText = (r: { moveWhen: string | null; moveIn: string | null }) =>
  r.moveWhen && r.moveWhen !== "Specific date" ? r.moveWhen : r.moveIn ? moveDay(r.moveIn) : "—";
/** Tenant type (older rows: the home type they picked). */
export const whoText = (r: { tenantType: string | null; homeType: string | null }) => r.tenantType ?? r.homeType ?? "—";
