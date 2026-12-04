import Image from "next/image";
import { copy } from "@/landing/copy";

const L = copy.privacy.listing;
const A = copy.privacy.alerts;

const Pin = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z" />
    <circle cx="12" cy="10" r="2.2" />
  </svg>
);
const Lock = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
const Bell = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </svg>
);

/** Screen 1: the listing as a tenant sees it — details shown, owner contact hidden. */
function ListingScreen() {
  return (
    <div className="ps ps-listing">
      <div className="ps-photo">
        <Image src="/landing/home-courtallam.jpg" alt="" fill sizes="(min-width: 1024px) 320px, 60vw" />
        <span className="ps-badge">
          <i aria-hidden="true" /> {L.badge}
        </span>
      </div>
      <div className="ps-body">
        <p className="ps-title">{L.title}</p>
        <p className="ps-place">
          <Pin /> {L.place}
        </p>
        <p className="ps-price">
          {L.price}
          <span>{L.per}</span>
        </p>
        <ul className="ps-facts">
          {L.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="ps-hidden">
          <Lock />
          <span>
            <strong>{L.hidden}</strong>
            <span className="ps-dots">+91 ••••• •••••</span>
          </span>
        </div>
        <span className="ps-btn">{L.cta}</span>
      </div>
    </div>
  );
}

/** Screen 2: the owner's notifications — a new tenant interest + listing activity. */
function AlertsScreen() {
  return (
    <div className="ps ps-alerts">
      <p className="ps-head">
        {A.heading}
        <span className="ps-bell">
          <Bell />
          <i aria-hidden="true" />
        </span>
      </p>
      <div className="ps-card ps-new">
        <p className="ps-new-title">
          <span className="ps-avatar">P</span>
          {A.title}
        </p>
        <p className="ps-new-text">{A.text}</p>
        <ul className="ps-meta">
          {A.meta.map((m) => (
            <li key={m}>{m}</li>
          ))}
          <li className="ps-masked">{A.phone}</li>
        </ul>
        <span className="ps-btn">{A.cta}</span>
      </div>
      <div className="ps-card ps-activity">
        <p className="ps-activity-title">{A.activity}</p>
        <div className="ps-stats">
          {A.stats.map((s) => (
            <span key={s.label}>
              <strong>{s.n}</strong>
              {s.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const ALTS = [
  "Sample listing as tenants see it: 2 BHK independent house in Tenkasi, ₹12,000 a month, owner contact hidden",
  "Owner notification: Priya, a family of 4 with a ₹10,000–15,000 budget, is interested in the 2 BHK house; 128 views and 14 interested",
];

/** Phone showing the screen for the active step (both stay mounted so the switch is a cross-fade). */
export function PropertyScreens({ step }: { step: number }) {
  return (
    <div className="app-phone" role="img" aria-label={ALTS[step]}>
      <span className="app-phone-island" aria-hidden="true" />
      <div className="app-phone-screens" aria-hidden="true">
        <div className={`app-phone-screen ps-wrap${step === 0 ? " is-active" : ""}`}>
          <ListingScreen />
        </div>
        <div className={`app-phone-screen ps-wrap${step === 1 ? " is-active" : ""}`}>
          <AlertsScreen />
        </div>
      </div>
    </div>
  );
}
