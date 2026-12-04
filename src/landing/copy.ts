/* All visible words on the owner landing page. Simple English / Tanglish only.
   The only Tamil-script line allowed is `brandLine`. */

export const copy = {
  meta: {
    title: "iFindHouse - நம்ம ஊரு App | First 500 owners post free",
    description: "Post your house free, or find one without a broker. Zero commission. Verified owners and tenants only.",
  },

  brandLine: "நம்ம ஊரு App",

  topBar: {
    logoLabel: "iFindHouse",
    seatsSuffix: "left",
    seatsGone: "All taken",
  },

  hero: {
    /** One question for each side: owners (house empty?) and tenants (looking for a house?). */
    titleLines: ["Veedu gaaliya irukka?", "Veedu thedureengala?"],
    sub: "Owners and tenants talk directly. No broker, no commission.",
    photoTag: "Real homes",
    /** One message per hero photo (same order as config.heroSlides). Simple English. */
    notes: [
      { avatar: "K", title: "Karthik wants to see your house", verified: true, meta: "Just now" },
      { icon: "heart", title: "25 people liked your house", meta: "This week" },
      { avatar: "P", title: "Priya: Is the house still free?", verified: true, meta: "2 min ago" },
      { icon: "calendar", title: "House visit fixed: Sunday, 11 AM", verified: true, meta: "Arun" },
      { icon: "rupee", title: "Deal done! ₹0 paid to broker", meta: "Today" },
    ],
    /** Small trust line under the hero button. */
    points: ["Verified owners and tenants", "Your number stays hidden"],
    /** The CTA under the question picker, per side. */
    picker: {
      owner: { cta: "Free-ah post pannunga" },
      tenant: { cta: "Requirement post pannunga", meta: "Broker fee ₹0" },
    },
    /** Owner | Tenant switch labels (same words as the form's switch). */
    switchLabel: "I am a",
    cta: "Free-ah Post Pannunga",
    counterLabel: "free spots left",
    counterGone: "All 500 free spots taken",
    counterUnavailable: "First 500 owners free",
    time: "Takes 1 minute",
  },

  zero: {
    kicker: "No more",
    bigLine: "1 MONTH RENT",
    toBroker: "to the broker.",
    payoff: "Unga rent. Full-ah ungalukku.",
  },

  privacy: {
    titleLines: ["Unga veedu.", "Unga rules."],
    steps: [
      "Photos upload pannunga",
      "Neenga choose panra photos mattum show aagum",
      "Phone number & location hidden",
      "Verified tenants mattum paakalaam",
    ],
    trust: "KYC verified tenants only.",
  },

  form: {
    titleLines: ["Unga spot-ah", "lock pannunga."],
    waitlistTitleLines: ["Join the", "waitlist."],
    counterSuffix: "free spots left",
    counterGone: "All 500 free spots taken",
    stepOf: (n: number) => `Step ${n} of 2`,
    name: { label: "Your name", placeholder: "Eg. Murugan" },
    phone: { label: "Phone number", placeholder: "10 digit number" },
    town: { label: "Property town", placeholder: "Choose your town", sheetTitle: "Unga town?" },
    area: { label: "Property area / locality", placeholder: "Eg. Courtallam Road" },
    next: "Next",
    step1Title: "Basic information",
    step2Title: "Property information",
    location: {
      useMine: "Use my location",
      locating: "Finding you...",
      added: "Location added",
      denied: "Location not allowed. Type the area instead.",
    },
    propertyType: { label: "Property type" },
    configuration: { label: "Property configuration" },
    rent: { label: "Expected monthly rent", sheetTitle: "Expected rent?", placeholder: "Choose a range" },
    when: { label: "Available from" },
    date: { label: "Choose the date" },
    tenantTypes: { label: "Preferred tenant type", hint: "Select one or more" },
    propertyCount: { label: "Number of properties available", sheetTitle: "How many properties?", placeholder: "Choose" },
    notes: { label: "Additional information", placeholder: "Eg. Car parking, near the bus stand, 24×7 water" },
    optional: "Optional",
    photos: {
      label: "House photos",
      optional: "Optional",
      add: "Add photos",
      hint: "Up to 10",
      remove: "Remove photo",
    },
    consent: "Send my confirmation on WhatsApp",
    back: "Back",
    submit: "Submit Property Details",
    submitWaitlist: "Notify me",
    saving: "Saving...",
    errors: {
      name: "Enter your name",
      phone: "Enter 10 digit number",
      phoneStart: "Number should start with 6, 7, 8 or 9",
      town: "Choose your town",
      area: "Enter the area / locality",
      when: "Choose one",
      propertyType: "Choose the property type",
      configuration: "Choose the configuration",
      rentRange: "Choose the expected rent",
      date: "Choose a date from today, within a year",
      network: "Could not save. Check internet and try again.",
    },
    success: {
      title: (n: number) => `Done! Unga spot #${n} locked.`,
      waitlistTitle: "Done! You are on the waitlist.",
      whatsapp: "WhatsApp-la confirmation varum.",
      noWhatsapp: "We will call you soon.",
      openWhatsapp: "Open WhatsApp",
      waText: (name: string) => `Hi iFindHouse, I just signed up. My name is ${name}.`,
    },
  },

  footer: {
    name: "iFindHouse",
    privacy: "Privacy",
    terms: "Terms",
    help: "WhatsApp help",
    credits: "Photo credits",
  },

  /** Mode switch in the top bar (Swiggy/Zepto style): the whole page follows it. */
  mode: {
    label: "I am a",
    owner: "Owner",
    tenant: "Tenant",
    ownerHint: "I have a house to rent",
    tenantHint: "I'm looking for a house",
  },

  /** Tenant mode: every visible word for people looking for a house. */
  tenant: {
    form: {
      titleLines: ["Unga requirement", "sollunga."],
      name: { label: "Your name", placeholder: "Eg. Priya" },
      phone: { label: "Phone number", placeholder: "10 digit number" },
      town: { label: "Preferred town", placeholder: "Choose your town", sheetTitle: "Endha town?" },
      area: { label: "Preferred area / locality", placeholder: "Eg. Near new bus stand" },
      step1Title: "Basic information",
      step2Title: "Rental requirements",
      tenantType: { label: "Tenant type" },
      bhk: { label: "Looking for" },
      budget: { label: "Expected monthly rental budget", sheetTitle: "Your budget?", placeholder: "Choose a range" },
      moveWhen: { label: "Planning to move in" },
      moveIn: { label: "Choose the date" },
      occupants: { label: "Number of occupants", sheetTitle: "How many people?", placeholder: "Choose" },
      facilities: { label: "Preferred nearby facilities", hint: "Select any" },
      notes: { label: "Any other requirements?", placeholder: "Eg. Ground floor, two-wheeler parking" },
      optional: "Optional",
      consent: "Send matching homes on WhatsApp",
      submit: "Post My Requirement",
      saving: "Saving...",
      errors: {
        town: "Choose your town",
        tenantType: "Choose the tenant type",
        bhk: "Choose what you are looking for",
        budget: "Choose your budget",
        moveWhen: "Choose when you plan to move",
        moveIn: "Choose a date from today, within a year",
        network: "Could not save. Check internet and try again.",
      },
      success: {
        title: "Done! Requirement posted.",
        updated: "Done! Requirement updated.",
        whatsapp: "Matching homes vandha WhatsApp-la solluvom.",
        noWhatsapp: "Matching homes vandha call pannuvom.",
        openWhatsapp: "Open WhatsApp",
        waText: (name: string) => `Hi iFindHouse, I posted my house requirement. My name is ${name}.`,
      },
    },
    sticky: { label: "Broker illama veedu", cta: "Post Requirement" },
  },

  sticky: {
    seatsSuffix: "free spots left",
    seatsGone: "Free spots over",
    cta: "Post Free",
    ctaGone: "Notify me",
  },
} as const;
