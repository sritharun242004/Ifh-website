"use client";

import { useEffect, useState } from "react";
import { copy } from "@/landing/copy";
import { INTRO_MS } from "@/landing/intro";
import { type Mode, useMode } from "./ModeProvider";
import { Odometer } from "./Odometer";
import { useSeats } from "./SeatsProvider";

const H = copy.hero;
const P = H.picker;
const M = copy.mode;

function HouseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

/**
 * The hero's copy: both questions (the chosen side in full ink), an Owner | Tenant switch, and
 * one button that follows the choice. Choosing also puts the form below in the same mode.
 */
export function HeroPicker() {
  const { mode, setMode } = useMode();
  const { left, total, status } = useSeats();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), INTRO_MS + 600);
    return () => clearTimeout(t);
  }, []);
  const tenant = mode === "tenant";
  const unavailable = status === "error" && left === null;
  const gone = left === 0;
  const pick = (m: Mode) => {
    if (m !== mode) setMode(m);
  };

  return (
    <div className="ha-copy">
      <h1 id="hero-h" className="ha-q">
        {(["owner", "tenant"] as const).map((m, i) => (
          <button
            key={m}
            type="button"
            className="ha-q-line"
            aria-pressed={mode === m}
            onClick={() => pick(m)}
            style={{ animationDelay: `calc(var(--intro) + ${i * 90}ms)` }}
          >
            {H.titleLines[i]}
          </button>
        ))}
      </h1>
      <p className="ha-sub">{H.sub}</p>

      <div className="ha-switch" role="radiogroup" aria-label={H.switchLabel} data-active={mode}>
        <span className="ha-switch-thumb" aria-hidden="true" />
        {(["owner", "tenant"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            tabIndex={mode === m ? 0 : -1}
            className="ha-switch-opt"
            onClick={() => pick(m)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                const next: Mode = mode === "owner" ? "tenant" : "owner";
                pick(next);
                requestAnimationFrame(() =>
                  (document.querySelector(`.ha-switch-opt[aria-checked="true"]`) as HTMLElement | null)?.focus(),
                );
              }
            }}
          >
            {m === "owner" ? <HouseIcon /> : <SearchIcon />}
            {m === "owner" ? M.owner : M.tenant}
          </button>
        ))}
      </div>

      <a id="hero-cta" className="ha-cta" href={tenant ? "#need" : "#lock"}>
        <span key={mode} className="ha-cta-label">
          {tenant ? P.tenant.cta : P.owner.cta}
        </span>
        <span className="ha-cta-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </span>
      </a>
      <p key={mode} className="ha-meta">
        {tenant ? (
          <span>{P.tenant.meta}</span>
        ) : unavailable || gone ? (
          <span>{gone ? H.counterGone : H.counterUnavailable}</span>
        ) : (
          <>
            <span className="live-dot" aria-hidden="true" />
            <span className={`ha-num${left === null ? " is-loading" : ""}`} aria-live="polite">
              <Odometer value={shown ? (left ?? total) : total} />
            </span>
            <span>{H.counterLabel}</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span>{H.time}</span>
      </p>
    </div>
  );
}
