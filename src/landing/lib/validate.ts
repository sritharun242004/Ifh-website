import { config } from "@/landing/config";
import { copy } from "@/landing/copy";

/* Shared by the form (instant feedback) and the API routes (source of truth). */

export type Step1 = { name: string; phone: string; town: string };
export type Availability = (typeof copy.form.when.options)[number];
export type Step2 = {
  locationText: string;
  lat: number | null;
  lng: number | null;
  availability: Availability | "";
  waConsent: boolean;
  photoCount: number;
};
export type Errors<T> = Partial<Record<keyof T, string>>;

const E = copy.form.errors;

/** Indian mobile → 10 digits, accepting +91 / 0 prefixes and spaces. */
export function cleanPhone(raw: string) {
  return raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
}

export function validateStep1(input: Partial<Record<keyof Step1, unknown>>) {
  const name = String(input.name ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  const phone = cleanPhone(String(input.phone ?? ""));
  const town = String(input.town ?? "");
  const errors: Errors<Step1> = {};
  if (name.length < 2) errors.name = E.name;
  if (phone.length !== 10) errors.phone = E.phone;
  else if (!/^[6-9]/.test(phone)) errors.phone = E.phoneStart;
  if (!(config.towns as readonly string[]).includes(town)) errors.town = E.town;
  return { data: { name, phone, town } as Step1, errors };
}

const num = (v: unknown, min: number, max: number) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};

export function validateStep2(input: Partial<Record<keyof Step2, unknown>>) {
  const locationText = String(input.locationText ?? "").trim().slice(0, 200);
  const lat = num(input.lat, -90, 90);
  const lng = num(input.lng, -180, 180);
  const availability = String(input.availability ?? "") as Step2["availability"];
  const errors: Errors<Step2> = {};
  if (!locationText && (lat === null || lng === null)) errors.locationText = E.location;
  if (!(copy.form.when.options as readonly string[]).includes(availability)) errors.availability = E.when;
  return {
    data: {
      locationText,
      lat,
      lng,
      availability,
      waConsent: input.waConsent === true,
      photoCount: Math.max(0, Math.min(10, Math.floor(Number(input.photoCount) || 0))),
    } as Step2,
    errors,
  };
}

export const hasErrors = (e: object) => Object.keys(e).length > 0;

/* ---------- tenant requirement (tenant mode) ---------- */
export const BHK_OPTIONS = ["1 RK", "1 BHK", "2 BHK", "3 BHK", "4+ BHK"] as const;
export type Bhk = (typeof BHK_OPTIONS)[number];
export type TenantReq = {
  name: string;
  phone: string;
  town: string;
  area: string;
  bhk: Bhk | "";
  budget: number | null; // ₹ per month
  moveIn: string; // YYYY-MM-DD
  waConsent: boolean;
};

const TE = copy.tenant.form.errors;

/** Today in India (YYYY-MM-DD), so "no past dates" means the tenant's today, not the server's. */
export function todayIST(now = new Date()) {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}

export function validateTenant(input: Partial<Record<keyof TenantReq, unknown>>) {
  const base = validateStep1({ name: input.name, phone: input.phone, town: input.town });
  const area = String(input.area ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  const bhk = String(input.bhk ?? "") as TenantReq["bhk"];
  const budgetRaw = typeof input.budget === "number" ? input.budget : Number(String(input.budget ?? "").replace(/[^\d]/g, ""));
  const budget = Number.isFinite(budgetRaw) && budgetRaw > 0 ? Math.round(budgetRaw) : null;
  const moveIn = String(input.moveIn ?? "").slice(0, 10);
  const errors: Errors<TenantReq> = { ...base.errors };
  if (errors.town) errors.town = TE.town;
  if (!(BHK_OPTIONS as readonly string[]).includes(bhk)) errors.bhk = TE.bhk;
  if (budget === null || budget < 1000 || budget > 500000) errors.budget = TE.budget;
  const today = todayIST();
  const max = todayIST(new Date(Date.now() + 366 * 86_400_000));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(moveIn) || moveIn < today || moveIn > max) errors.moveIn = TE.moveIn;
  return {
    data: { ...base.data, area, bhk, budget, moveIn, waConsent: input.waConsent === true } as TenantReq,
    errors,
  };
}
