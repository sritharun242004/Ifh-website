"use client";

import { useEffect, useId, useRef, useState } from "react";
import { config } from "@/landing/config";
import { copy } from "@/landing/copy";
import { newEventId, track, trackCustom } from "@/landing/lib/pixel";
import {
  BHK_OPTIONS,
  BUDGET_RANGES,
  DEFAULT_HOME_TYPE,
  HOME_TYPES,
  cleanPhone,
  hasErrors,
  todayIST,
  validateStep1,
  validateTenant,
  type Errors,
  type TenantReq,
} from "@/landing/lib/validate";
import { ArrowRight } from "./Icons";
import { ModeToggle } from "./ModeToggle";
import { SheetSelect } from "./SheetSelect";

const F = copy.tenant.form;
/** Step label, Next and Back are shared with the owner form. */
const S = copy.form;
type Form = Omit<TenantReq, "budget">;
type Done = { name: string; consent: boolean; updated: boolean };

/** UTM params + fbclid from the landing URL. */
function readTracking() {
  const q = new URLSearchParams(location.search);
  const utm: Record<string, string> = {};
  q.forEach((v, k) => {
    if (k.startsWith("utm_")) utm[k] = v;
  });
  return { utm, fbclid: q.get("fbclid") };
}

const ORDER: (keyof TenantReq)[] = ["name", "phone", "town", "homeType", "bhk", "budgetRange", "moveIn"];
const STEP1: (keyof TenantReq)[] = ["name", "phone", "town"];

/**
 * Tenant mode: house requirement in two steps, like the owner form — 1) name, phone, town;
 * 2) home type, bedrooms (not for offices), budget range, area, move-in. Step 1 is checked on the device; one save at the end.
 */
export function TenantForm() {
  const uid = useId();
  const ids = (k: string) => `${uid}-${k}`;
  const [f, setF] = useState<Form>({
    name: "",
    phone: "",
    town: "",
    area: "",
    homeType: DEFAULT_HOME_TYPE,
    bhk: "",
    budgetRange: "",
    moveIn: "",
    waConsent: true,
  });
  const [err, setErr] = useState<Errors<TenantReq>>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const townSheet = useRef<HTMLDialogElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const stepHeading = useRef<HTMLParagraphElement>(null);

  // Computed on the client so the static page never bakes in a stale date.
  useEffect(() => setToday(todayIST()), []);
  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);
  // Move focus to the new step for keyboard + screen-reader users (as in the owner form).
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) stepHeading.current?.focus();
    moved.current = true;
  }, [step]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setErr((e) => ({ ...e, [k]: undefined }));
  };
  const check = (k: keyof TenantReq) => {
    const { errors } = validateTenant(f);
    setErr((e) => ({ ...e, [k]: errors[k] }));
  };

  const focusFirst = (errors: Errors<TenantReq>) => {
    const first = ORDER.find((k) => errors[k]);
    if (!first) return;
    if (STEP1.includes(first)) setStep(1);
    requestAnimationFrame(() =>
      document.getElementById(ids(first === "bhk" ? "bhk-0" : first === "budgetRange" ? "budget-0" : first))?.focus(),
    );
  };

  const onNext = (e: React.FormEvent) => {
    e.preventDefault();
    const { errors } = validateStep1({ name: f.name, phone: f.phone, town: f.town });
    setErr((p) => ({ ...p, name: errors.name, phone: errors.phone, town: errors.town }));
    if (hasErrors(errors)) return focusFirst(errors);
    trackCustom("TenantStep1Complete", { town: f.town });
    setStep(2);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const { data, errors } = validateTenant(f);
    setErr(errors);
    if (hasErrors(errors)) return focusFirst(errors);
    setBusy(true);
    setFormError("");
    const eventId = newEventId();
    let res: Response | null = null;
    try {
      res = await fetch("/api/tenant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ...readTracking(), website: honeypot, eventId }),
      });
    } catch {
      res = null;
    }
    const body = (await res?.json().catch(() => ({}))) as
      { updated?: boolean; errors?: Errors<TenantReq> } | undefined;
    setBusy(false);
    if (!res || !res.ok) {
      if (body?.errors) {
        setErr(body.errors);
        focusFirst(body.errors);
      } else setFormError(F.errors.network);
      return;
    }
    track("Lead", { content_name: "tenant_requirement", town: data.town, bhk: data.bhk }, eventId);
    setDone({ name: data.name, consent: data.waConsent, updated: !!body?.updated });
  };

  if (done) {
    const wa = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(F.success.waText(done.name))}`;
    return (
      <div className="form-card success" ref={successRef} tabIndex={-1} role="status">
        <svg className="success-tick" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="30" />
          <path d="M19 33.5 28 42l17-19" />
        </svg>
        <p className="success-title">{done.updated ? F.success.updated : F.success.title}</p>
        <p className="success-sub">{done.consent ? F.success.whatsapp : F.success.noWhatsapp}</p>
        <a className="btn-secondary" href={wa} target="_blank" rel="noopener noreferrer">
          <WaIcon />
          {F.success.openWhatsapp}
        </a>
      </div>
    );
  }

  const errOf = (k: keyof TenantReq) =>
    err[k] ? (
      <p className="err" id={ids(`${k}-err`)}>
        {err[k]}
      </p>
    ) : null;

  return (
    <div className="form-card">
      {step === 1 && <ModeToggle />}
      <div className="progress" aria-hidden="true">
        <span className="is-on" />
        <span className={step === 2 ? "is-on" : ""} />
      </div>
      <p className="step-label" ref={stepHeading} tabIndex={-1}>
        {S.stepOf(step)}
      </p>

      {step === 1 ? (
        <form onSubmit={onNext} noValidate>
          <div className="hp" aria-hidden="true">
            <label>
              Website
              <input
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </label>
          </div>

          <div className="field">
            <label htmlFor={ids("name")}>{F.name.label}</label>
            <input
              id={ids("name")}
              type="text"
              autoComplete="name"
              placeholder={F.name.placeholder}
              value={f.name}
              onChange={(e) => set("name", e.target.value)}
              onBlur={() => f.name && check("name")}
              aria-invalid={!!err.name}
              aria-describedby={err.name ? ids("name-err") : undefined}
            />
            {errOf("name")}
          </div>

          <div className="field">
            <label htmlFor={ids("phone")}>{F.phone.label}</label>
            <div className={`phone-input${err.phone ? " is-invalid" : ""}`}>
              <span className="prefix" aria-hidden="true">
                +91
              </span>
              <input
                id={ids("phone")}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder={F.phone.placeholder}
                maxLength={10}
                value={f.phone}
                onChange={(e) => set("phone", cleanPhone(e.target.value).slice(0, 10))}
                onBlur={() => f.phone && check("phone")}
                aria-invalid={!!err.phone}
                aria-describedby={err.phone ? ids("phone-err") : undefined}
              />
            </div>
            {errOf("phone")}
          </div>

          <div className="field">
            <span className="label" id={ids("town-label")}>
              {F.town.label}
            </span>
            <button
              type="button"
              id={ids("town")}
              className={`select-btn${f.town ? "" : " is-empty"}${err.town ? " is-invalid" : ""}`}
              aria-labelledby={`${ids("town-label")} ${ids("town")}`}
              aria-haspopup="dialog"
              aria-describedby={err.town ? ids("town-err") : undefined}
              onClick={() => townSheet.current?.showModal()}
            >
              <span>{f.town || F.town.placeholder}</span>
              <Chevron />
            </button>
            {errOf("town")}
          </div>

          <dialog
            ref={townSheet}
            className="sheet"
            aria-labelledby={ids("sheet-title")}
            onClick={(e) => e.target === e.currentTarget && townSheet.current?.close()}
          >
            <div className="sheet-inner">
              <span className="sheet-grip" aria-hidden="true" />
              <p className="sheet-title" id={ids("sheet-title")}>
                {F.town.sheetTitle}
              </p>
              <div className="sheet-options" role="radiogroup" aria-labelledby={ids("sheet-title")}>
                {config.towns.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={f.town === t}
                    className="sheet-option"
                    onClick={() => {
                      set("town", t);
                      townSheet.current?.close();
                      document.getElementById(ids("town"))?.focus();
                    }}
                  >
                    {t}
                    {f.town === t && <Check />}
                  </button>
                ))}
              </div>
            </div>
          </dialog>

          <button className="btn-primary" type="submit">
            {S.next}
            <ArrowRight />
          </button>
        </form>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <SheetSelect
            label={F.homeType.label}
            sheetTitle={F.homeType.sheetTitle}
            options={HOME_TYPES}
            value={f.homeType}
            onChange={(v) => set("homeType", v)}
            error={err.homeType}
          />

          {f.homeType !== "Office space" && (
            <fieldset className="field" aria-describedby={err.bhk ? ids("bhk-err") : undefined}>
              <legend>{F.bhk.label}</legend>
              <div className="chips">
                {BHK_OPTIONS.map((o, i) => (
                  <label key={o} className="chip">
                    <input
                      id={ids(`bhk-${i}`)}
                      type="radio"
                      name={ids("bhk")}
                      value={o}
                      checked={f.bhk === o}
                      onChange={() => set("bhk", o)}
                    />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
              {errOf("bhk")}
            </fieldset>
          )}

          <fieldset className="field" aria-describedby={err.budgetRange ? ids("budgetRange-err") : undefined}>
            <legend>{F.budget.label}</legend>
            <div className="chips chips-wide">
              {BUDGET_RANGES.map((r, i) => (
                <label key={r.label} className="chip">
                  <input
                    id={ids(`budget-${i}`)}
                    type="radio"
                    name={ids("budget")}
                    value={r.label}
                    checked={f.budgetRange === r.label}
                    onChange={() => set("budgetRange", r.label)}
                  />
                  <span>{r.label}</span>
                </label>
              ))}
            </div>
            {errOf("budgetRange")}
          </fieldset>

          <div className="field">
            <label htmlFor={ids("area")}>
              {F.area.label} <span className="optional">{F.area.optional}</span>
            </label>
            <input
              id={ids("area")}
              type="text"
              autoComplete="address-level3"
              placeholder={F.area.placeholder}
              value={f.area}
              maxLength={120}
              onChange={(e) => set("area", e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor={ids("moveIn")}>{F.moveIn.label}</label>
            <input
              id={ids("moveIn")}
              type="date"
              className={`date-input${f.moveIn ? "" : " is-empty"}`}
              min={today || undefined}
              value={f.moveIn}
              onChange={(e) => set("moveIn", e.target.value)}
              onBlur={() => f.moveIn && check("moveIn")}
              aria-invalid={!!err.moveIn}
              aria-describedby={err.moveIn ? ids("moveIn-err") : undefined}
            />
            {errOf("moveIn")}
          </div>

          <label className="consent">
            <input
              type="checkbox"
              checked={f.waConsent}
              onChange={(e) => set("waConsent", e.target.checked)}
            />
            <span className="box" aria-hidden="true">
              <Check />
            </span>
            <span>{F.consent}</span>
          </label>

          {formError && (
            <p className="err form-err" role="alert">
              {formError}
            </p>
          )}

          <button className="btn-primary" type="submit" disabled={busy} aria-busy={busy}>
            {busy ? F.saving : F.submit}
            {!busy && <ArrowRight />}
          </button>
          <button type="button" className="btn-text" onClick={() => setStep(1)} disabled={busy}>
            {S.back}
          </button>
        </form>
      )}
    </div>
  );
}

function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12.5 10 17l9-10" />
    </svg>
  );
}
function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2z" />
    </svg>
  );
}
