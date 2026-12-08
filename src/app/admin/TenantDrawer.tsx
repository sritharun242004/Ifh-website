"use client";
import { useEffect } from "react";
import { MapPin, MessageCircle, Phone, X } from "lucide-react";
import DeleteRecord from "./DeleteRecord";
import { fmtDate } from "./status";
import { budgetText, moveText, sourceText, TENANT_STAGES, tenantStage, whoText, type Tenant, type TenantStatus } from "./tenantMeta";

/** Full requirement for one tenant, with Call / WhatsApp / Maps and the stage picker. */
export default function TenantDrawer({
  tenant: t,
  onClose,
  onMove,
  onDelete,
}: {
  tenant: Tenant;
  onClose: () => void;
  onMove: (t: Tenant, status: TenantStatus) => void;
  onDelete: (t: Tenant) => Promise<void>;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const meta = tenantStage(t.status);
  // Tenants don't drop a pin: search Maps for the area they asked for.
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [t.area, t.town, "Tamil Nadu"].filter(Boolean).join(", "),
  )}`;

  return (
    <>
      <div className="drawerBack" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="tenantTitle">
        <div className="drawerHead">
          <button className="drawerClose" onClick={onClose} aria-label="Close">
            <X size={17} />
          </button>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span className="pill" style={{ background: meta.soft, color: meta.color }}>
              <i className="dot" style={{ background: meta.color }} />
              {meta.label}
            </span>
            <span className="seatTag">TENANT</span>
          </div>
          <h2 id="tenantTitle">{t.name}</h2>
          <div className="contactActions">
            <a className="btn small" href={`tel:+91${t.phone}`}>
              <Phone size={14} /> Call
            </a>
            <a className="btn small wa" href={`https://wa.me/91${t.phone}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={14} /> WhatsApp
            </a>
            <a className="btn small" href={mapsHref} target="_blank" rel="noopener noreferrer">
              <MapPin size={14} /> Maps
            </a>
          </div>
        </div>

        <div className="drawerBody">
          <dl className="infoGrid">
            <div>
              <dt>Phone</dt>
              <dd>+91 {t.phone.slice(0, 5)} {t.phone.slice(5)}</dd>
            </div>
            <div>
              <dt>Town</dt>
              <dd>{t.town}</dd>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <dt>Area / locality wanted</dt>
              <dd>
                {t.area || "—"}
                {" · "}
                <a href={mapsHref} target="_blank" rel="noopener noreferrer">
                  <MapPin size={12} style={{ verticalAlign: -2 }} /> Open in Maps
                </a>
              </dd>
            </div>
            <div>
              <dt>Tenant type</dt>
              <dd>{whoText(t)}</dd>
            </div>
            <div>
              <dt>Looking for</dt>
              <dd>{t.bhk || "—"}</dd>
            </div>
            <div>
              <dt>Budget</dt>
              <dd>{budgetText(t)}</dd>
            </div>
            <div>
              <dt>Move-in</dt>
              <dd>{moveText(t)}</dd>
            </div>
            <div>
              <dt>Occupants</dt>
              <dd>{t.occupants || "—"}</dd>
            </div>
            <div>
              <dt>Nearby facilities</dt>
              <dd>{t.facilities.length ? t.facilities.join(", ") : "—"}</dd>
            </div>
            {t.notes && (
              <div style={{ gridColumn: "1 / -1" }}>
                <dt>Other requirements</dt>
                <dd style={{ whiteSpace: "pre-wrap" }}>{t.notes}</dd>
              </div>
            )}
            <div>
              <dt>WhatsApp updates</dt>
              <dd>{t.waConsent ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt>Posted</dt>
              <dd>
                {fmtDate(t.createdAt)}
                {t.updatedAt !== t.createdAt ? ` · updated ${fmtDate(t.updatedAt)}` : ""}
              </dd>
            </div>
            {sourceText(t) && (
              <div style={{ gridColumn: "1 / -1" }}>
                <dt>Source</dt>
                <dd>{sourceText(t)}</dd>
              </div>
            )}
          </dl>

          <div>
            <p className="sectionLabel">Stage</p>
            <div className="statusPicker">
              {TENANT_STAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={t.status === s.id ? "on" : ""}
                  style={t.status === s.id ? { color: s.color, background: s.soft } : undefined}
                  onClick={() => t.status !== s.id && onMove(t, s.id)}
                  aria-pressed={t.status === s.id}
                >
                  <i className="dot" style={{ background: s.color }} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <DeleteRecord name={t.name} onDelete={() => onDelete(t)} />
        </div>
      </aside>
    </>
  );
}
