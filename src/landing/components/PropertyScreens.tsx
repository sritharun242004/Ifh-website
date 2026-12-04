import Image from "next/image";
import { copy } from "@/landing/copy";

const P = copy.privacy;
type Cat = (typeof P.categories)[number];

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
const Play = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
);
const Phone = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </svg>
);

/** The listing card as a tenant sees it (sample data). */
function ListingScreen({ c }: { c: Cat }) {
  const l = c.listing;
  return (
    <div className="ps ps-listing">
      <p className="ps-app">iFindHouse · Properties</p>
      <div className="ps-photo">
        <Image src={c.photo} alt="" fill sizes="(min-width: 1024px) 280px, 46vw" />
        <span className="ps-badge">
          <i aria-hidden="true" /> {l.badge}
        </span>
      </div>
      <div className="ps-body">
        <p className="ps-title">{l.title}</p>
        <p className="ps-place">
          <Pin /> {l.place}
        </p>
        <p className="ps-price">
          {l.price}
          <span>{P.perMonth}</span>
        </p>
        <ul className="ps-facts">
          {l.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="ps-actions">
          <span className="ps-btn ps-btn-ghost">
            <Play /> {P.videoTour}
          </span>
          <span className="ps-btn">{P.contact}</span>
        </div>
        <p className="ps-protected">
          <Lock /> {P.protected}
        </p>
      </div>
    </div>
  );
}

/** The owner's notification for a new tenant interest (sample data). */
function AlertScreen({ c }: { c: Cat }) {
  const a = c.alert;
  return (
    <div className="ps ps-alerts">
      <p className="ps-app">iFindHouse · Owner</p>
      <div className="ps-card ps-new">
        <p className="ps-new-title">
          <span className="ps-avatar">{a.avatar}</span>
          {P.newInterest}
        </p>
        <p className="ps-new-text">{a.text}</p>
        <dl className="ps-rows">
          {a.rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="ps-masked">
          <Phone /> {a.phone}
        </p>
        <span className="ps-btn">{P.viewEnquiry}</span>
      </div>
    </div>
  );
}

/** One phone frame holding all four screens of a kind; the active one cross-fades in. */
function PhoneStack({ step, label, kind }: { step: number; label: string; kind: "tenant" | "owner" }) {
  const c = P.categories[step];
  const alt =
    kind === "tenant"
      ? `${label}: ${c.listing.title}, ${c.listing.place}, ${c.listing.price} per month, contact details protected (sample)`
      : `${label}: ${c.alert.text} (sample)`;
  return (
    <div className="app-phone" role="img" aria-label={alt}>
      <span className="app-phone-island" aria-hidden="true" />
      <div className="app-phone-screens" aria-hidden="true">
        {P.categories.map((cat, i) => (
          <div key={cat.name} className={`app-phone-screen ps-wrap${i === step ? " is-active" : ""}`}>
            {kind === "tenant" ? <ListingScreen c={cat} /> : <AlertScreen c={cat} />}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Tenant view + owner view for the active category, each with its label and caption. */
export function PropertyScreens({ step }: { step: number }) {
  const c = P.categories[step];
  return (
    <div className="pc-previews">
      <figure className="pc-preview">
        <p className="pc-preview-label">{P.tenantLabel}</p>
        <PhoneStack step={step} label={P.tenantLabel} kind="tenant" />
        <figcaption key={`t${step}`} className="pc-caption">
          <strong>{c.tenant.title}</strong>
          <span>{c.tenant.body}</span>
        </figcaption>
      </figure>
      <figure className="pc-preview">
        <p className="pc-preview-label">{P.ownerLabel}</p>
        <PhoneStack step={step} label={P.ownerLabel} kind="owner" />
        <figcaption key={`o${step}`} className="pc-caption">
          <strong>{c.owner.title}</strong>
          <span>{c.owner.body}</span>
        </figcaption>
      </figure>
    </div>
  );
}
