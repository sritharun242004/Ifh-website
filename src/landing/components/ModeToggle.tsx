"use client";

import { copy } from "@/landing/copy";
import { useMode, type Mode } from "./ModeProvider";

const M = copy.mode;

/** Segmented Owner / Tenant switch (Swiggy/Zepto-style mode pill) in the top bar. */
export function ModeToggle() {
  const { mode, setMode } = useMode();
  const opts: { key: Mode; label: string; hint: string }[] = [
    { key: "owner", label: M.owner, hint: M.ownerHint },
    { key: "tenant", label: M.tenant, hint: M.tenantHint },
  ];
  const choose = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    // Land at the top of the new mode's story, like switching app modes.
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div className="mode-toggle" role="radiogroup" aria-label={M.label} data-active={mode}>
      <span className="mode-thumb" aria-hidden="true" />
      {opts.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={mode === o.key}
          tabIndex={mode === o.key ? 0 : -1}
          title={o.hint}
          className="mode-opt"
          onClick={() => choose(o.key)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              const next: Mode = mode === "owner" ? "tenant" : "owner";
              const sibling = [...(e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(".mode-opt") ?? [])].find((b) => b !== e.currentTarget);
              choose(next);
              sibling?.focus();
            }
          }}
        >
          {o.label}
          <span className="sr-only">: {o.hint}</span>
        </button>
      ))}
    </div>
  );
}
