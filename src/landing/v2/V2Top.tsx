"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight, Briefcase, House, Store, UserRound, Users } from "lucide-react";
import { useMode, type Mode } from "@/landing/components/ModeProvider";
import { useSeats } from "@/landing/components/SeatsProvider";
import { v2 } from "./copy";

const H = v2.hero;
const CAT_ICON = { house: House, office: Briefcase, shop: Store, shared: Users } as const;

/** Opens the owner or tenant form further down the page. */
export function useOpenForm() {
  const { setMode } = useMode();
  return (mode: Mode) => {
    setMode(mode);
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      document.getElementById(mode === "owner" ? "lock" : "need")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" }),
    );
  };
}

/** Free listings left, as "498 / 500". */
export function ListingsLeft({ suffix, className = "" }: { suffix: string; className?: string }) {
  const { left, total } = useSeats();
  return (
    <p className={`v2-left ${className}`}>
      <span className="live-dot" aria-hidden="true" />
      <b>{left ?? total}</b>
      <span className="v2-left-total"> / {total}</span> {suffix}
    </p>
  );
}

/** Section 1: the two questions, a home photo, what can be listed, and the two ways in. */
export function V2Top() {
  const openForm = useOpenForm();
  return (
    <section className="v2-top" aria-labelledby="v2-hero-h">
      <div className="v2-hero">
        <div className="v2-hero-text">
          <h1 id="v2-hero-h" className="v2-hero-h">
            <span>{H.lines[0]}</span>
            <span className="is-pine">{H.lines[1]}</span>
          </h1>
          <p className="v2-hero-sub">{H.sub}</p>
        </div>
        <div className="v2-hero-photo">
          <Image src="/landing/home-gate.jpg" alt={H.photoAlt} fill priority sizes="(min-width: 900px) 520px, 100vw" />
        </div>
      </div>

      <div className="v2-wrap">
        <h2 className="v2-rule-h">{H.categoriesTitle}</h2>
        <ul className="v2-cats">
          {H.categories.map((c) => {
            const Icon = CAT_ICON[c.id];
            return (
              <li key={c.id} className="v2-cat">
                <span className="v2-cat-photo">
                  <Image src={c.photo} alt={c.alt} fill sizes="(min-width: 900px) 180px, 40vw" />
                </span>
                <span className="v2-cat-body">
                  <span className="v2-chip" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="v2-cat-name">{c.name}</span>
                </span>
              </li>
            );
          })}
        </ul>

        <div className="v2-roles">
          <article className="v2-role">
            <h3>
              <span className="v2-chip" aria-hidden="true">
                <House />
              </span>
              {H.owner.title}
            </h3>
            <p>{H.owner.body}</p>
            <button type="button" className="v2-btn" data-track="cta_click" onClick={() => openForm("owner")}>
              {H.owner.cta}
              <ArrowRight aria-hidden="true" />
            </button>
            <div className="v2-role-foot">
              <ListingsLeft suffix={H.listingsLeft} className="is-center" />
            </div>
          </article>
          <article className="v2-role">
            <h3>
              <span className="v2-chip" aria-hidden="true">
                <UserRound />
              </span>
              {H.tenant.title}
            </h3>
            <p>{H.tenant.body}</p>
            <button type="button" className="v2-btn" data-track="cta_click" onClick={() => openForm("tenant")}>
              {H.tenant.cta}
              <ArrowRight aria-hidden="true" />
            </button>
            {/* same footer height as the owner card, so both buttons line up */}
            <div className="v2-role-foot" aria-hidden="true" />
          </article>
        </div>
      </div>
    </section>
  );
}

/** Section 1 footer: owner and tenant connect directly, no commission. Leads into "How it works". */
export function V2Direct() {
  const D = v2.direct;
  const toHow = () => {
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("how")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };
  return (
    <section className="v2-wrap" aria-labelledby="v2-direct-h">
      <div className="v2-direct">
        <div className="v2-direct-art" aria-hidden="true">
          <span className="v2-direct-who">
            <span className="v2-direct-circle">
              <House strokeWidth={1.8} />
            </span>
            {D.owner}
          </span>
          <span className="v2-direct-link">
            <span className="v2-direct-pill">{D.pill}</span>
            <svg viewBox="0 0 96 40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 13h80l-10-9M90 27H10l10 9" />
            </svg>
          </span>
          <span className="v2-direct-who">
            <span className="v2-direct-circle">
              <UserRound strokeWidth={1.8} />
            </span>
            {D.tenant}
          </span>
        </div>
        <h2 id="v2-direct-h" className="v2-direct-h">
          {D.title}
          <span>{D.title2}</span>
        </h2>
        <p className="v2-direct-sub">{D.sub}</p>
        <button type="button" className="v2-btn v2-btn-wide" onClick={toHow}>
          {D.cta}
          <ArrowDown aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
