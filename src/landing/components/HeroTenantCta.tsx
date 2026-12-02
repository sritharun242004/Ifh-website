"use client";

import { ArrowRight } from "./Icons";
import { useMode } from "./ModeProvider";

/** Hero's tenant button: switch the form to tenant mode, then bring the tenant form into view. */
export function HeroTenantCta({ label }: { label: string }) {
  const { setMode } = useMode();
  return (
    <a
      className="btn-secondary hero-cta-tenant"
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
      {label}
      <ArrowRight />
    </a>
  );
}
