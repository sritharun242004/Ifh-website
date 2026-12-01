"use client";

import { useRef } from "react";
import { copy } from "@/landing/copy";
import { useMode, type Mode } from "./ModeProvider";

const M = copy.mode;

/**
 * Owner / Tenant switch (Swiggy/Zepto-style mode pill) at the top of the form card. Each mode has
 * its own form, so switching swaps the card under the visitor's thumb: we keep the switch at the
 * same spot on screen and hand focus to the new card's switch.
 */
export function ModeToggle() {
  const { mode, setMode } = useMode();
  const ref = useRef<HTMLDivElement>(null);
  const opts: { key: Mode; label: string; hint: string }[] = [
    { key: "owner", label: M.owner, hint: M.ownerHint },
    { key: "tenant", label: M.tenant, hint: M.tenantHint },
  ];
  const choose = (m: Mode) => {
    if (m === mode) return;
    const before = ref.current?.getBoundingClientRect().top ?? 0;
    setMode(m);
    requestAnimationFrame(() => {
      const next = document.querySelector<HTMLElement>(`.only-${m} .mode-toggle`);
      if (!next) return;
      window.scrollBy({ top: next.getBoundingClientRect().top - before, behavior: "instant" as ScrollBehavior });
      next.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
    });
  };
  return (
    <div className="mode-toggle" role="radiogroup" aria-label={M.label} data-active={mode} ref={ref}>
      <span className="mode-thumb" aria-hidden="true" />
      {opts.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={mode === o.key}
          tabIndex={mode === o.key ? 0 : -1}
          className="mode-opt"
          onClick={() => choose(o.key)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              choose(mode === "owner" ? "tenant" : "owner");
            }
          }}
        >
          <span className="mode-label">{o.label}</span>
          <span className="mode-hint">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}
