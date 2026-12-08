import { config } from "@/landing/config";
import { copy } from "@/landing/copy";

/* Shared by the forms (instant feedback) and the API routes (source of truth). */

/* ---------- options (both forms) ---------- */
export const BHK_OPTIONS = ["1 RK", "1 BHK", "2 BHK", "3 BHK", "4+ BHK"] as const;
export type Bhk = (typeof BHK_OPTIONS)[number];

/** Monthly rent / budget ranges (owner: expected rent, tenant: budget). `min` is kept as a number. */
export const RENT_RANGES = [
  { label: "Under ₹5,000", min: 0 },
  { label: "₹5,000 – ₹10,000", min: 5000 },
  { label: "₹10,000 – ₹15,000", min: 10000 },
  { label: "₹15,000 – ₹25,000", min: 15000 },
  { label: "₹25,000 – ₹50,000", min: 25000 },
  { label: "₹50,000+", min: 50000 },
] as const;
export type RentRange = (typeof RENT_RANGES)[number]["label"];
export const RENT_LABELS = RENT_RANGES.map((r) => r.label) as unknown as readonly RentRange[];

export const SPECIFIC_DATE = "Specific date";

/* owner */
export const PROPERTY_TYPES = ["Rental house", "Office space", "Commercial shop"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
export const AVAILABLE_FROM = ["Ready to move", "Within 15 days", "Within 1 month", "After 1 month", SPECIFIC_DATE] as const;
export type AvailableFrom = (typeof AVAILABLE_FROM)[number];
export const PREFERRED_TENANTS = ["Family", "Working professionals", "Senior citizens", "Students", "Bachelors", "Open to all"] as const;
export type PreferredTenant = (typeof PREFERRED_TENANTS)[number];
export const PROPERTY_COUNTS = ["1", "2", "3", "4", "5+"] as const;

/* tenant */
export const TENANT_TYPES = [
  "Family",
  "Working professionals",
  "Senior citizens",
  "Students",
  "Bachelors",
  "Office space",
  "Commercial shop",
] as const;
export type TenantType = (typeof TENANT_TYPES)[number];
export const LOOKING_FOR = [...BHK_OPTIONS, "Shared accommodation"] as const;
export type LookingFor = (typeof LOOKING_FOR)[number];
export const MOVE_WHEN = ["Immediately", "Within 15 days", "Within 1 month", "After 1 month", SPECIFIC_DATE] as const;
export type MoveWhen = (typeof MOVE_WHEN)[number];
export const OCCUPANTS = ["1", "2", "3", "4", "5", "6+"] as const;
export const FACILITIES = ["School", "College", "Hospital", "Workplace", "Bus stand", "Railway station", "Market"] as const;
export type Facility = (typeof FACILITIES)[number];
/** Business tenants don't pick a BHK. */
export const isBusinessTenant = (t: string) => t === "Office space" || t === "Commercial shop";

/* ---------- types ---------- */
export type Step1 = { name: string; phone: string; town: string; area: string };
export type Step2 = {
  propertyType: PropertyType | "";
  configuration: Bhk | ""; // houses only
  rentRange: RentRange | "";
  availability: AvailableFrom | "";
  availableDate: string; // YYYY-MM-DD, only for "Specific date"
  tenantTypes: PreferredTenant[];
  propertyCount: string;
  notes: string;
  lat: number | null;
  lng: number | null;
  geoAccuracy: number | null; // GPS accuracy of the pin, metres
  geoAddress: string; // the address found for the pin
  waConsent: boolean;
  photoCount: number;
};
export type Errors<T> = Partial<Record<keyof T, string>>;

const E = copy.form.errors;
const TE = copy.tenant.form.errors;

/** Indian mobile → 10 digits, accepting +91 / 0 prefixes and spaces. */
export function cleanPhone(raw: string) {
  return raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
}
const clean = (v: unknown, max: number) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
const longText = (v: unknown) => String(v ?? "").trim().replace(/[ \t]+/g, " ").slice(0, 500);
const oneOf = <T extends string>(list: readonly T[], v: unknown): T | "" =>
  (list as readonly string[]).includes(String(v ?? "")) ? (String(v) as T) : "";
const manyOf = <T extends string>(list: readonly T[], v: unknown): T[] =>
  Array.isArray(v) ? list.filter((o) => v.includes(o)) : [];

/** Today in India (YYYY-MM-DD), so "no past dates" means the user's today, not the server's. */
export function todayIST(now = new Date()) {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}
/** A date from today up to a year ahead, else "". */
function validDate(v: unknown) {
  const d = String(v ?? "").slice(0, 10);
  const max = todayIST(new Date(Date.now() + 366 * 86_400_000));
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= todayIST() && d <= max ? d : "";
}

/** Step 1 of both forms: name, phone, town, area / locality. */
export function validateStep1(input: Partial<Record<keyof Step1, unknown>>) {
  const name = clean(input.name, 80);
  const phone = cleanPhone(String(input.phone ?? ""));
  const town = String(input.town ?? "");
  const area = clean(input.area, 120);
  const errors: Errors<Step1> = {};
  if (name.length < 2) errors.name = E.name;
  if (phone.length !== 10) errors.phone = E.phone;
  else if (!/^[6-9]/.test(phone)) errors.phone = E.phoneStart;
  if (!(config.districts as readonly string[]).includes(town)) errors.town = E.town;
  if (area.length < 2) errors.area = E.area;
  return { data: { name, phone, town, area } as Step1, errors };
}

const num = (v: unknown, min: number, max: number) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};

/** Owner step 2: property information. */
export function validateStep2(input: Partial<Record<keyof Step2, unknown>>) {
  const propertyType = oneOf(PROPERTY_TYPES, input.propertyType);
  const house = propertyType === "Rental house";
  const configuration = house ? oneOf(BHK_OPTIONS, input.configuration) : "";
  const rentRange = oneOf(RENT_LABELS, input.rentRange);
  const availability = oneOf(AVAILABLE_FROM, input.availability);
  const availableDate = availability === SPECIFIC_DATE ? validDate(input.availableDate) : "";
  const errors: Errors<Step2> = {};
  if (!propertyType) errors.propertyType = E.propertyType;
  if (house && !configuration) errors.configuration = E.configuration;
  if (!rentRange) errors.rentRange = E.rentRange;
  if (!availability) errors.availability = E.when;
  else if (availability === SPECIFIC_DATE && !availableDate) errors.availableDate = E.date;
  return {
    data: {
      propertyType,
      configuration,
      rentRange,
      availability,
      availableDate,
      tenantTypes: manyOf(PREFERRED_TENANTS, input.tenantTypes),
      propertyCount: oneOf(PROPERTY_COUNTS, input.propertyCount),
      notes: longText(input.notes),
      lat: num(input.lat, -90, 90),
      lng: num(input.lng, -180, 180),
      geoAccuracy: num(input.geoAccuracy, 0, 100000),
      geoAddress: clean(input.geoAddress, 300),
      waConsent: input.waConsent === true,
      photoCount: Math.max(0, Math.min(10, Math.floor(Number(input.photoCount) || 0))),
    } as Step2,
    errors,
  };
}

export const hasErrors = (e: object) => Object.keys(e).length > 0;

/* ---------- tenant requirement ---------- */
export type TenantReq = Step1 & {
  tenantType: TenantType | "";
  bhk: LookingFor | ""; // "Looking for"; not asked for office space / shop
  budgetRange: RentRange | "";
  budget: number | null; // ₹ per month: the range's lower bound
  moveWhen: MoveWhen | "";
  moveIn: string; // YYYY-MM-DD, only for "Specific date"
  occupants: string;
  facilities: Facility[];
  notes: string;
  waConsent: boolean;
};

export function validateTenant(input: Partial<Record<keyof TenantReq, unknown>>) {
  const base = validateStep1({ name: input.name, phone: input.phone, town: input.town, area: input.area });
  const tenantType = oneOf(TENANT_TYPES, input.tenantType);
  const business = isBusinessTenant(tenantType);
  const bhk = business ? "" : oneOf(LOOKING_FOR, input.bhk);
  const range = RENT_RANGES.find((r) => r.label === String(input.budgetRange ?? ""));
  const moveWhen = oneOf(MOVE_WHEN, input.moveWhen);
  const moveIn = moveWhen === SPECIFIC_DATE ? validDate(input.moveIn) : "";
  const errors: Errors<TenantReq> = { ...base.errors };
  if (errors.town) errors.town = TE.town;
  if (!tenantType) errors.tenantType = TE.tenantType;
  if (!business && !bhk) errors.bhk = TE.bhk;
  if (!range) errors.budgetRange = TE.budget;
  if (!moveWhen) errors.moveWhen = TE.moveWhen;
  else if (moveWhen === SPECIFIC_DATE && !moveIn) errors.moveIn = TE.moveIn;
  return {
    data: {
      ...base.data,
      tenantType,
      bhk,
      budgetRange: (range?.label ?? "") as RentRange | "",
      budget: range ? range.min : null,
      moveWhen,
      moveIn,
      occupants: oneOf(OCCUPANTS, input.occupants),
      facilities: manyOf(FACILITIES, input.facilities),
      notes: longText(input.notes),
      waConsent: input.waConsent === true,
    } as TenantReq,
    errors,
  };
}
