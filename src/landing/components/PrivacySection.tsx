"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/landing/copy";
import { PropertyScreens } from "./PropertyScreens";
import { RevealLines } from "./RevealLines";

const P = copy.privacy;
const STEPS = P.steps;

/**
 * Section 2, "Your Property. Your Control.": two steps (how tenants see the listing, and how the
 * owner hears about interest), driven by scroll progress through the section. The inner panel
 * uses native position: sticky, so scrolling is never hijacked; the section is simply taller than
 * one screen and the step follows the scroll position. The tabs jump to a step.
 */
export function PrivacySection() {
  const section = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const range = r.height - innerHeight;
      const p = range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 0;
      setStep(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  // Tapping a tab scrolls to that step's part of the section.
  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    const range = el.offsetHeight - innerHeight;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: top + ((i + 0.5) / STEPS.length) * range, behavior: smooth ? "smooth" : "auto" });
  };

  const s = STEPS[step];
  return (
    <section ref={section} className="privacy" aria-labelledby="privacy-h">
      <div className="privacy-sticky">
        <div className="pc-head">
          <RevealLines id="privacy-h" className="h2" lines={P.titleLines} />
          <p className="pc-sub">{P.sub}</p>
        </div>

        <div className="pc-tabs" role="tablist" aria-label={P.titleLines.join(" ")}>
          {STEPS.map((t, i) => (
            <button
              key={t.tab}
              type="button"
              role="tab"
              aria-selected={i === step}
              className="pc-tab"
              onClick={() => goTo(i)}
            >
              <span className="pc-tab-n">{String(i + 1).padStart(2, "0")}</span>
              {t.tab}
            </button>
          ))}
        </div>

        <div className="pc-text" key={step}>
          <p className="pc-title">{s.title}</p>
          <p className="pc-body">{s.body}</p>
          <p className="pc-note">{s.note}</p>
        </div>

        <PropertyScreens step={step} />
      </div>
    </section>
  );
}
