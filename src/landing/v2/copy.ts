/* Words for the alternative landing page (/v2), from the client's layout. English except the hero
   questions; the brand tagline stays as on the main page. */

export const v2 = {
  meta: {
    title: "iFindHouse - நம்ம ஊரு App | Rent without brokers",
    description: "List your rental property free or post what you need. Owners and tenants connect directly, no brokerage commission.",
  },
  hero: {
    lines: ["Veedu gaaliya irukka?", "Veedu thedureengala?"],
    sub: "Find rental properties or reach potential tenants directly, without brokerage commission.",
    photoAlt: "A white independent house behind a gate in a residential street",
    categoriesTitle: "What can you list or find on iFindHouse?",
    categories: [
      { id: "house", name: "Rental Houses", photo: "/landing/home-courtallam.jpg", alt: "An independent rental house with a gate" },
      { id: "office", name: "Office Spaces", photo: "/landing/cat-office.jpg", alt: "An office space with desks" },
      { id: "shop", name: "Commercial Shops", photo: "/landing/cat-shop.jpg", alt: "A shop front on a market street" },
      { id: "shared", name: "Shared Accommodation", photo: "/landing/cat-shared.jpg", alt: "A shared room with beds" },
    ],
    owner: { title: "Property Owner", body: "Showcase your property. Get notified when tenants show interest.", cta: "List My Property" },
    tenant: { title: "Tenant", body: "Tell us your rental needs. Discover properties that match.", cta: "Post My Requirement" },
    listingsLeft: "free listings left",
  },
  direct: {
    pill: "Direct",
    owner: "Property owner",
    tenant: "Tenant",
    title: "No Brokerage Commission.",
    title2: "Just Direct Connections.",
    sub: "Helping property owners find tenants and tenants find the right property.",
    cta: "See How iFindHouse Works",
  },
  how: {
    title: "How iFindHouse Works",
    sub: "See how tenants and property owners get notified and connected.",
    steps: [
      { id: "match", title: "Tenant match notification", body: "Tenants get notified when matching rental properties are available." },
      { id: "enquiry", title: "Property owner enquiry notification", body: "Property owners get enquiry alerts when tenants show interest." },
      { id: "weekly", title: "Weekly enquiries summary", body: "Owners get weekly enquiry summaries and follow-up status updates." },
      { id: "premium", title: "Premium tenant direct contact", body: "Premium tenants can contact property owners directly." },
      { id: "relocation", title: "Relocation details to owners", body: "Owners can see where tenants are relocating from and where they want to move." },
      { id: "interest", title: "Property interest counts", body: "Owners can track interest counts and response activity." },
      { id: "delay", title: "Delay analysis report", body: "If a property is not occupied within one month, owners receive an analysis report with reasons and suggestions." },
    ],
    sample: "Sample screens, for illustration.",
  },
  start: {
    title: "Your Next Rental Connection",
    title2: "Starts Here.",
    sub: "Explore and experience iFindHouse.",
    listingsLeft: "free listings left",
    help: "How can we help you?",
    owner: { title: "Owner", body: "I have a property to rent.", cta: "List My Property" },
    tenant: { title: "Tenant", body: "I'm looking for a property.", cta: "Post My Requirement" },
  },
  tenantArea: {
    label: "Preferred areas",
    hint: "Type an area and press Enter. Add up to 5 (eg. Courtallam Road, Varkala Palam side, ITI side).",
  },
  posted: {
    owner: {
      greet: "Dear Property Owner,",
      title: "Your Listing Has Been Posted!",
      waitlistTitle: "You're on the Waitlist!",
      sub: "We'll notify you on WhatsApp when interested tenants match your property.",
      cardTitle: "Your Listing Preview",
      note: "This is how tenants will see your property listing.",
      waSub: "Get notified when tenants show interest in your property.",
      waText: (name: string) => `Hi iFindHouse, I just listed my property. My name is ${name}.`,
    },
    tenant: {
      greet: "Dear Tenant,",
      title: "Your Requirement Has Been Posted!",
      updatedTitle: "Your Requirement Has Been Updated!",
      sub: "We'll notify you on WhatsApp when suitable rental properties that match your requirement are available.",
      cardTitle: "Your Search Requirement",
      waSub: "Get notified when houses meet your requirement.",
      waText: (name: string) => `Hi iFindHouse, I posted my house requirement. My name is ${name}.`,
    },
  },
} as const;
