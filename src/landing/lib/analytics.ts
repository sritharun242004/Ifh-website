"use client";

/*
 * First-party, anonymous visit analytics for the landing page (shown in /admin → Analytics).
 * One record per page view: where the visitor came from, device, how far they scrolled, active
 * seconds spent on each section, and the key actions they took. No name, phone or IP is stored;
 * the visitor id is a random id kept in this browser only (to count returning visitors).
 * Sent with navigator.sendBeacon on load and whenever the tab is hidden, so it never blocks the page.
 */

import { SECTIONS, type EventId, type SectionId } from "./analytics-shared";

export { SECTIONS, EVENTS, type EventId, type SectionId } from "./analytics-shared";

type Visit = {
  id: string;
  visitor: string;
  returning: boolean;
  path: string;
  mode: "owner" | "tenant";
  referrer: string;
  utm: Record<string, string>;
  fbclid: boolean;
  device: "mobile" | "tablet" | "desktop";
  activeMs: number;
  maxScroll: number; // % of the page
  sections: Partial<Record<SectionId, number>>; // active ms with the section in the middle of the screen
  reached: SectionId[];
  events: Partial<Record<EventId, number>>;
};

let visit: Visit | null = null;
const TICK = 1000;
const IDLE_MS = 60_000;

const uuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
        (+c ^ (Math.random() * 16) >> (+c / 4)).toString(16),
      );

function visitorId(): { id: string; returning: boolean } {
  try {
    const old = localStorage.getItem("ifh_vid");
    if (old) return { id: old, returning: true };
    const id = uuid();
    localStorage.setItem("ifh_vid", id);
    return { id, returning: false };
  } catch {
    return { id: uuid(), returning: false };
  }
}

function send() {
  if (!visit) return;
  const body = JSON.stringify(visit);
  try {
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "text/plain" }))) {
      void fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } });
    }
  } catch {
    /* analytics must never break the page */
  }
}

/** Count an action for this visit (safe to call before start / on the server). */
export function trackEvent(e: EventId) {
  if (!visit) return;
  visit.events[e] = (visit.events[e] ?? 0) + 1;
  // Conversions are sent straight away: a visitor may close the tab right after posting.
  if (e === "owner_done" || e === "tenant_done" || e === "owner_step1" || e === "tenant_step1") send();
}

/**
 * Start measuring this page view. Runs once per page load: calling it again (React re-mounting
 * the component) is a no-op, so one page view is never counted twice. It stops with the page.
 */
export function startAnalytics() {
  if (visit || typeof window === "undefined") return;
  if (/bot|crawl|spider|lighthouse|headless|preview/i.test(navigator.userAgent)) return;

  const q = new URLSearchParams(location.search);
  const utm: Record<string, string> = {};
  q.forEach((v, k) => {
    if (k.startsWith("utm_")) utm[k] = v.slice(0, 120);
  });
  const w = Math.min(screen.width, innerWidth);
  const { id: vid, returning } = visitorId();
  let ref = "";
  try {
    ref = document.referrer ? new URL(document.referrer).hostname : "";
  } catch {
    /* unreadable referrer */
  }
  visit = {
    id: uuid(),
    visitor: vid,
    returning,
    path: location.pathname,
    mode: q.get("mode") === "tenant" ? "tenant" : "owner",
    referrer: ref === location.hostname ? "" : ref,
    utm,
    fbclid: q.has("fbclid"),
    device: w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop",
    activeMs: 0,
    maxScroll: 0,
    sections: {},
    reached: [],
    events: {},
  };

  let lastInput = Date.now();
  const onInput = () => (lastInput = Date.now());
  const inputs = ["scroll", "pointerdown", "keydown", "touchstart", "mousemove"] as const;
  inputs.forEach((e) => addEventListener(e, onInput, { passive: true }));

  const tick = () => {
    if (!visit || document.visibilityState !== "visible" || Date.now() - lastInput > IDLE_MS) return;
    visit.activeMs += TICK;
    const h = document.documentElement;
    const scrolled = Math.round(((scrollY + innerHeight) / Math.max(h.scrollHeight, 1)) * 100);
    visit.maxScroll = Math.max(visit.maxScroll, Math.min(100, scrolled));
    const mid = innerHeight / 2;
    for (const s of SECTIONS) {
      const el = document.querySelector(s.sel);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.height === 0) continue; // the hidden form (other mode)
      // Reached: half of it on screen, or a quarter of the screen for sections taller than that.
      const shown = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (shown >= Math.min(r.height * 0.5, innerHeight * 0.25) && !visit.reached.includes(s.id)) visit.reached.push(s.id);
      if (r.top <= mid && r.bottom > mid) visit.sections[s.id] = (visit.sections[s.id] ?? 0) + TICK;
    }
  };
  // Link / button clicks, wherever they are on the page (incl. server-rendered parts like the footer).
  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element | null)?.closest?.("a, button, [data-track]");
    if (!el) return;
    const named = el.getAttribute("data-track") as EventId | null;
    const href = el.getAttribute("href") ?? "";
    if (named) trackEvent(named);
    else if (/wa\.me|whatsapp\.com/.test(href)) trackEvent("whatsapp_click");
    else if (href === "#lock" || href === "#need") trackEvent("cta_click");
  };
  document.addEventListener("click", onClick, { capture: true });

  window.setInterval(tick, TICK);
  tick();

  const onHide = () => document.visibilityState === "hidden" && send();
  document.addEventListener("visibilitychange", onHide);
  addEventListener("pagehide", send);
  // A first record straight away, so visitors who leave within seconds are still counted.
  window.setTimeout(send, 3000);
}
