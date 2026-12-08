"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/landing/copy";
import { PropertyScreens } from "./PropertyScreens";
import { RevealLines } from "./RevealLines";
import { useMode } from "./ModeProvider";

const P = copy.privacy;
const STEPS = P.categories;

/**
 * Section 2, "Find the Right Property. Reach the Right Tenant.": four kinds of rental (house,
 * office, shop, shared). For each, a phone shows the listing as tenants see it and another the
 * owner's interest notification. The category follows scroll progress through the section
 * (native position: sticky, never hijacked); tapping a category jumps to it.
 */
export function PrivacySection() {
  const { setMode } = useMode();
  const section = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  // Phones show one view at a time: each category is two scroll stops (tenant view, then owner view).
  const [view, setView] = useState<0 | 1>(0);
  const stops = () => (matchMedia("(max-width: 1023px)").matches ? 2 : 1);
  // While a tapped tab smooth-scrolls to its stop, hold the screen on the target: otherwise every
  // stop it passes on the way (e.g. 01's "You get notified") flashes up for a moment.
  const jump = useRef<{ idx: number; timer: number } | null>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const range = r.height - innerHeight;
      const p = range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 0;
      const per = stops();
      const idx = Math.min(STEPS.length * per - 1, Math.floor(p * STEPS.length * per));
      if (jump.current) {
        if (idx !== jump.current.idx) return;
        clearTimeout(jump.current.timer);
        jump.current = null;
      }
      setStep(Math.floor(idx / per));
      setView(per === 2 ? ((idx % 2) as 0 | 1) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      if (jump.current) clearTimeout(jump.current.timer);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  // Phones: keep the active category pill in view inside its sideways row.
  const cats = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = cats.current;
    const pill = row?.children[step] as HTMLElement | undefined;
    if (!row || !pill || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: pill.offsetLeft - row.clientWidth / 2 + pill.offsetWidth / 2, behavior: "smooth" });
  }, [step]);

  // Tapping a tab scrolls to that step's part of the section.
  const goTo = (i: number, v: 0 | 1 = 0) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    const range = el.offsetHeight - innerHeight;
    const per = stops();
    const idx = i * per + (per === 2 ? v : 0);
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStep(i);
    setView(per === 2 ? v : 0);
    if (jump.current) clearTimeout(jump.current.timer);
    // Released when the scroll lands on the target, or after 1.5s if the visitor scrolls elsewhere.
    jump.current = { idx, timer: window.setTimeout(() => (jump.current = null), 1500) };
    scrollTo({ top: top + ((idx + 0.5) / (STEPS.length * per)) * range, behavior: smooth ? "smooth" : "auto" });
  };

  // The two calls to action open the matching form (owner or tenant) further down the page.
  const openForm = (mode: "owner" | "tenant") => {
    setMode(mode);
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      document.getElementById(mode === "owner" ? "lock" : "need")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" }),
    );
  };

  return (
    <section ref={section} className="privacy" aria-labelledby="privacy-h">
      <div className="privacy-sticky">
        <div className="pc-head">
          <RevealLines id="privacy-h" className="h2" lines={P.titleLines} />
          <p className="pc-sub">{P.sub}</p>
        </div>

        <div ref={cats} className="pc-cats" role="tablist" aria-label="Property categories">
          {STEPS.map((c, i) => (
            <button
              key={c.name}
              type="button"
              role="tab"
              aria-selected={i === step}
              className="pc-cat"
              onClick={() => goTo(i)}
            >
              <span className="pc-cat-n">{String(i + 1).padStart(2, "0")}</span>
              {c.name}
            </button>
          ))}
        </div>

        {/* Phones only: which of the two views is showing; tap to flip. */}
        <div className="pc-views" role="tablist" aria-label="Preview">
          {[P.tenantLabel, P.ownerLabel].map((l, i) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={view === i}
              className="pc-view"
              onClick={() => goTo(step, i as 0 | 1)}
            >
              {l}
            </button>
          ))}
        </div>

        <PropertyScreens step={step} view={view} />

        <div className="pc-foot">
          <p className="pc-count" aria-hidden="true">
            {step + 1}/{STEPS.length}
          </p>
          <div className="pc-ctas">
            <button type="button" className="pc-cta" data-track="cta_click" onClick={() => openForm("owner")}>
              {P.listOwner}
            </button>
            <button type="button" className="pc-cta pc-cta-ghost" data-track="cta_click" onClick={() => openForm("tenant")}>
              {P.postNeed}
            </button>
          </div>
          <p className="pc-sample">{P.sampleNote}</p>
        </div>
      </div>
    </section>
  );
}
