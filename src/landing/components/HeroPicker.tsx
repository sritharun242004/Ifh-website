"use client";

import { useEffect, useState } from "react";
import { copy } from "@/landing/copy";
import { INTRO_MS } from "@/landing/intro";
import { type Mode, useMode } from "./ModeProvider";
import { Odometer } from "./Odometer";
import { useSeats } from "./SeatsProvider";

const H = copy.hero;
const P = H.picker;

/**
 * The hero's copy block over the photo: the two questions ARE the choice. Tapping one slides the
 * leaf pill behind it, swaps the button under it, and puts the form below in the same mode.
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
    <div className="hx-copy">
      <h1 id="hero-h" className="hx-q">
        {(["owner", "tenant"] as const).map((m, i) => (
          <button
            key={m}
            type="button"
            className="hx-q-line"
            aria-pressed={mode === m}
            onClick={() => pick(m)}
            style={{ animationDelay: `calc(var(--intro) + ${i * 90}ms)` }}
          >
            <span>{H.titleLines[i]}</span>
          </button>
        ))}
      </h1>
      <p className="hx-sub">{H.sub}</p>

      <div className="hx-actions">
        <a id="hero-cta" className="hx-cta" href={tenant ? "#need" : "#lock"}>
          <span key={mode} className="hx-cta-label">
            {tenant ? P.tenant.cta : P.owner.cta}
          </span>
          <span className="hx-cta-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </span>
        </a>
        <p key={mode} className="hx-meta">
          {tenant ? (
            <span>{P.tenant.meta}</span>
          ) : unavailable || gone ? (
            <span>{gone ? H.counterGone : H.counterUnavailable}</span>
          ) : (
            <>
              <span className="live-dot" aria-hidden="true" />
              <span className={`hx-num${left === null ? " is-loading" : ""}`} aria-live="polite">
                <Odometer value={shown ? (left ?? total) : total} />
              </span>
              <span>{H.counterLabel}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{H.time}</span>
        </p>
      </div>

      <ul className="hx-trust">
        {H.points.map((p) => (
          <li key={p}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 12.5 10 17l9-10" />
            </svg>
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
