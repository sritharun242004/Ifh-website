"use client";

import { useEffect, useState } from "react";
import { copy } from "@/landing/copy";
import { INTRO_MS } from "@/landing/intro";
import { useMode } from "./ModeProvider";
import { Odometer } from "./Odometer";
import { useSeats } from "./SeatsProvider";

const D = copy.hero.doors;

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
function Arrow() {
  return (
    <span className="door-arrow" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M5 12h13M13 6l6 6-6 6" />
      </svg>
    </span>
  );
}

/**
 * The hero's two answers, one per question: owners post their house (with the live free-spot
 * count), tenants post what they need. The tenant door switches the form to tenant mode first.
 */
export function HeroDoors() {
  const { left, total, status } = useSeats();
  const { setMode } = useMode();
  const unavailable = status === "error" && left === null;
  const gone = left === 0;
  // Hold at the total until the hero is on screen, so the roll-down is seen, not hidden by the intro.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), INTRO_MS + 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="hero-doors">
      <a id="hero-cta" className="door door--owner" href="#lock">
        <span className="door-icon">
          <HouseIcon />
        </span>
        <Arrow />
        <span className="door-tag">{D.owner.tag}</span>
        <span className="door-title">{D.owner.title}</span>
        <span className="door-meta">
          {unavailable || gone ? (
            gone ? copy.hero.counterGone : copy.hero.counterUnavailable
          ) : (
            <>
              <span className="live-dot" aria-hidden="true" />
              <span className={`door-num${left === null ? " is-loading" : ""}`} aria-live="polite">
                <Odometer value={shown ? (left ?? total) : total} />
              </span>
              {copy.hero.counterLabel}
            </>
          )}
        </span>
      </a>
      <a
        className="door door--tenant"
        href="?mode=tenant#need"
        onClick={(e) => {
          e.preventDefault();
          setMode("tenant");
          const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          requestAnimationFrame(() =>
            document.getElementById("need")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }),
          );
        }}
      >
        <span className="door-icon">
          <SearchIcon />
        </span>
        <Arrow />
        <span className="door-tag">{D.tenant.tag}</span>
        <span className="door-title">{D.tenant.title}</span>
        <span className="door-meta">{D.tenant.meta}</span>
      </a>
    </div>
  );
}
