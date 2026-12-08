/* Sections and actions measured by the landing-page analytics (shared by client and server). */

/** Page sections, in page order. `sel` finds the element; the forms share one slot each. */
export const SECTIONS = [
  { id: "hero", sel: "section.hero" },
  { id: "zero", sel: "section.zero" },
  { id: "categories", sel: "section.privacy" },
  { id: "owner_form", sel: "#lock" },
  { id: "tenant_form", sel: "#need" },
  { id: "footer", sel: "footer.foot" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

/** Actions worth counting. */
export const EVENTS = [
  "cta_click", // hero / sticky "List your house" or "Tell us what you need"
  "mode_tenant", // switched the form to tenant
  "owner_step1", // owner finished step 1
  "owner_done", // owner finished step 2 (took a spot)
  "tenant_step1",
  "tenant_done",
  "location_used",
  "whatsapp_click",
] as const;
export type EventId = (typeof EVENTS)[number];
