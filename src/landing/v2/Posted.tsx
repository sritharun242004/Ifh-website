"use client";

import type { ReactNode } from "react";
import {
  ArrowRight,
  BedDouble,
  Bell,
  CalendarDays,
  Check,
  ClipboardCheck,
  House,
  IndianRupee,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Target,
  UserRound,
  Users,
} from "lucide-react";
import { config } from "@/landing/config";
import { v2 } from "./copy";

type Row = { icon: ReactNode; label: string; value: string };

const dash = (v: string | null | undefined) => (v && v.trim() ? v : "—");
const mask = (phone: string) => `******${phone.slice(-4)}`;
const waLink = (text: string) => `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(text)}`;

/* ---------- owner ---------- */
export type OwnerPostedData = {
  name: string;
  phone: string;
  town: string;
  area: string;
  propertyType: string;
  configuration: string;
  rentRange: string;
  tenantTypes: string[];
  availability: string;
  availableDate: string;
  position: number;
  waitlist: boolean;
};

export function OwnerPosted({ d }: { d: OwnerPostedData }) {
  const P = v2.posted.owner;
  // "2 BHK House", "Office Space", "Commercial Shop": reads like a listing, as tenants would see it.
  const kind: Record<string, string> = { "Rental house": "House", "Office space": "Office Space", "Commercial shop": "Commercial Shop" };
  const title = [d.configuration, kind[d.propertyType] ?? d.propertyType].filter(Boolean).join(" ") || "Your property";
  const rows: Row[] = [
    { icon: <House />, label: "Property type", value: dash(d.propertyType) },
    ...(d.configuration ? [{ icon: <BedDouble />, label: "Configuration", value: d.configuration }] : []),
    { icon: <IndianRupee />, label: "Expected rent", value: d.rentRange ? `${d.rentRange} / month` : "—" },
    { icon: <MapPin />, label: "Property location", value: [d.area, d.town].filter(Boolean).join(", ") },
    { icon: <Users />, label: "Preferred tenant type", value: d.tenantTypes.length ? d.tenantTypes.join(", ") : "Open to all" },
    {
      icon: <CalendarDays />,
      label: "Available from",
      value: d.availability === "Specific date" && d.availableDate ? fmtDay(d.availableDate) : dash(d.availability),
    },
    { icon: <Phone />, label: "Contact", value: mask(d.phone) },
  ];
  return (
    <Shell
      greet={P.greet}
      title={d.waitlist ? P.waitlistTitle : P.title}
      sub={P.sub}
      art="owner"
      cardTitle={P.cardTitle}
      listingTitle={title}
      rows={rows}
      note={P.note}
      wa={waLink(P.waText(d.name))}
      waSub={P.waSub}
      perks={[
        { icon: <Bell />, text: "Instant WhatsApp alerts" },
        { icon: <UserRound />, text: "Interested tenant updates" },
        { icon: <ShieldCheck />, text: "Trusted direct connect" },
      ]}
    />
  );
}

/* ---------- tenant ---------- */
export type TenantPostedData = {
  name: string;
  town: string;
  area: string;
  tenantType: string;
  bhk: string;
  budgetRange: string;
  occupants: string;
  moveWhen: string;
  moveIn: string;
  updated: boolean;
};

export function TenantPosted({ d }: { d: TenantPostedData }) {
  const P = v2.posted.tenant;
  const business = d.tenantType === "Office space" || d.tenantType === "Commercial shop";
  const rows: Row[] = [
    { icon: <House />, label: "Looking for", value: business ? d.tenantType : dash(d.bhk) },
    { icon: <Users />, label: "Tenant type", value: dash(d.tenantType) },
    { icon: <IndianRupee />, label: "Budget", value: d.budgetRange ? `${d.budgetRange} / month` : "—" },
    { icon: <MapPin />, label: "Preferred location(s)", value: [d.town, d.area].filter(Boolean).join(", ") },
    ...(d.occupants
      ? [{ icon: <Users />, label: "Family size", value: `${d.occupants} ${d.occupants === "1" ? "person" : "members"}` }]
      : []),
    {
      icon: <CalendarDays />,
      label: "Move-in preference",
      value: d.moveWhen === "Specific date" && d.moveIn ? fmtDay(d.moveIn) : dash(d.moveWhen),
    },
  ];
  return (
    <Shell
      greet={P.greet}
      title={d.updated ? P.updatedTitle : P.title}
      sub={P.sub}
      art="tenant"
      cardTitle={P.cardTitle}
      rows={rows}
      wa={waLink(P.waText(d.name))}
      waSub={P.waSub}
      perks={[
        { icon: <Bell />, text: "Instant WhatsApp alerts" },
        { icon: <Target />, text: "Only matching properties" },
        { icon: <ShieldCheck />, text: "Trusted & verified listings" },
      ]}
    />
  );
}

/* ---------- shared layout ---------- */
function Shell({
  greet,
  title,
  sub,
  art,
  cardTitle,
  listingTitle,
  rows,
  note,
  wa,
  waSub,
  perks,
}: {
  greet: string;
  title: string;
  sub: string;
  art: "owner" | "tenant";
  cardTitle: string;
  listingTitle?: string;
  rows: Row[];
  note?: string;
  wa: string;
  waSub: string;
  perks: { icon: ReactNode; text: string }[];
}) {
  return (
    <div className="v2-posted" role="status">
      <div className="v2-posted-head">
        <div>
          <p className="v2-greet">{greet}</p>
          <p className="v2-posted-title">{title}</p>
          <p className="v2-posted-sub">{sub}</p>
        </div>
        <span className={`v2-posted-art is-${art}`} aria-hidden="true">
          <House strokeWidth={1.6} />
          <span className="v2-posted-badge">{art === "owner" ? <Check strokeWidth={3} /> : <Search strokeWidth={2.6} />}</span>
        </span>
      </div>

      <div className="v2-preview">
        <div className="v2-preview-top">
          <span className="v2-preview-name">
            <ClipboardCheck aria-hidden="true" />
            {cardTitle}
          </span>
          <span className="v2-ok">
            <Check strokeWidth={3} aria-hidden="true" /> Posted successfully
          </span>
        </div>
        {listingTitle && (
          <p className="v2-listing-title">
            <House aria-hidden="true" />
            {listingTitle}
          </p>
        )}
        <dl className="v2-rows">
          {rows.map((r) => (
            <div key={r.label}>
              <dt>
                <span aria-hidden="true">{r.icon}</span>
                {r.label}
              </dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        {note && <p className="v2-preview-note">{note}</p>}
      </div>

      <a className="v2-wa" href={wa} target="_blank" rel="noopener noreferrer">
        <WaIcon />
        <span>
          <b>Open WhatsApp</b>
          <small>{waSub}</small>
        </span>
        <ArrowRight aria-hidden="true" />
      </a>

      <ul className="v2-perks">
        {perks.map((p) => (
          <li key={p.text}>
            <span aria-hidden="true">{p.icon}</span>
            {p.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

const fmtDay = (ymd: string) =>
  new Date(`${ymd}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2z" />
    </svg>
  );
}
