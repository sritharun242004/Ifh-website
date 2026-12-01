"use client";

import { useEffect, useRef } from "react";
import { copy } from "@/landing/copy";
import { track } from "@/landing/lib/pixel";
import { RevealLines } from "./RevealLines";
import { TenantForm } from "./TenantForm";
import { useMode } from "./ModeProvider";

/** Tenant mode's form section (#need), in place of the owner "lock your spot" section. */
export function TenantFormSection() {
  const ref = useRef<HTMLElement>(null);
  const { mode } = useMode();

  // ViewContent once, when the tenant form comes into view in tenant mode.
  useEffect(() => {
    const el = ref.current;
    if (!el || mode !== "tenant") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          track("ViewContent", { content_name: "tenant_form" });
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  return (
    <section id="need" ref={ref} className="lock only-tenant" aria-labelledby="need-h">
      <RevealLines id="need-h" className="h2" lines={copy.tenant.form.titleLines} />
      <TenantForm />
    </section>
  );
}
