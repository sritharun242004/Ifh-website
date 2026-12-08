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
      owner: { cta: "List your house for free" },
      tenant: { cta: "Tell us what you need", meta: "Broker fee ₹0" },
    },
    /** Owner | Tenant switch labels (same words as the form's switch). */
    switchLabel: "I am a",
    cta: "List your house for free",
    counterLabel: "free spots left",
    counterGone: "All 500 free spots taken",
    counterUnavailable: "First 500 owners free",
    time: "Takes 1 minute",
  },

  zero: {
    kicker: "No more",
    bigLine: "1 MONTH RENT",
    toBroker: "to the broker.",
    payoff: "Your rent. All of it, yours.",
  },

  /** Section 2: four kinds of rental, each with how tenants see it and how the owner is notified. */
  privacy: {
    titleLines: ["Find the Right Property.", "Reach the Right Tenant."],
    sub: "From rental homes to business spaces, discover how iFindHouse makes renting simpler through direct connections.",
    tenantLabel: "Tenants see",
    ownerLabel: "You get notified",
    listOwner: "List Your Property",
    postNeed: "Post Your Requirement",
    sampleNote: "Sample property and tenant details, for illustration.",
    protected: "Contact details protected",
    contact: "Contact Owner",
    videoTour: "Video Tour",
    perMonth: "Per month",
    newInterest: "New Tenant Interest!",
    viewEnquiry: "View Enquiry",
    categories: [
      {
        name: "Rental House",
        tenant: { title: "Let families discover your rental home.", body: "Showcase your house with photos, video tours, rental details and availability." },
        owner: { title: "Know who's interested in your home.", body: "Get notified when tenants show interest, along with their rental requirements and move-in preferences." },
        photo: "/landing/home-courtallam.jpg",
        listing: { badge: "Available for rent", title: "2 BHK Independent House", place: "Courtallam Road, Tenkasi", price: "₹12,000", facts: ["2 BHK · Semi-furnished", "Car parking · Family preferred"] },
        alert: {
          avatar: "P",
          text: "Priya from Tenkasi is interested in your 2 BHK rental house.",
          rows: [["Tenant profile", "Family of 4"], ["Monthly rental budget", "₹10,000–₹15,000"], ["Move-in preference", "Immediately"]],
          phone: "******3452",
        },
      },
      {
        name: "Office Space",
        tenant: { title: "The right workspace for the right business.", body: "Let businesses explore your office space, facilities, location and rental price." },
        owner: { title: "Connect with businesses looking for office space.", body: "Receive enquiries with their budget, space requirements and expected occupancy date." },
        photo: "/landing/cat-office.jpg",
        listing: { badge: "Available for lease", title: "Furnished Office · 1,200 sq.ft.", place: "Trivandrum Road, Tirunelveli", price: "₹28,000", facts: ["12 workstations · Meeting room", "Power backup · Lift access"] },
        alert: {
          avatar: "K",
          text: "Karthik from Tirunelveli is interested in your office space.",
          rows: [["Business", "IT services · 10 people"], ["Monthly budget", "₹25,000–₹30,000"], ["Occupancy", "Within 1 month"]],
          phone: "******8814",
        },
      },
      {
        name: "Commercial Shop",
        tenant: { title: "Give your commercial space greater visibility.", body: "Help entrepreneurs discover suitable shops based on location, size and rental budget." },
        owner: { title: "Your next business tenant could be looking now.", body: "Get notified when prospective tenants express interest in your commercial property." },
        photo: "/landing/cat-shop.jpg",
        listing: { badge: "Available for rent", title: "Ground-floor Shop · 450 sq.ft.", place: "Main Bazaar, Tenkasi", price: "₹15,000", facts: ["Road-facing · Shutter front", "Water & EB connection"] },
        alert: {
          avatar: "S",
          text: "Suresh from Tenkasi is interested in your commercial shop.",
          rows: [["Business", "Mobile accessories store"], ["Monthly budget", "₹10,000–₹15,000"], ["Move-in preference", "Within 15 days"]],
          phone: "******2290",
        },
      },
      {
        name: "Shared Accommodation",
        tenant: { title: "Make shared living easier to discover.", body: "Showcase your shared accommodation to students and working professionals." },
        owner: { title: "Reach people looking for shared living spaces.", body: "Receive tenant interest notifications with their budget, accommodation preferences and move-in date." },
        photo: "/landing/cat-shared.jpg",
        listing: { badge: "Beds available", title: "Shared Room · 2 sharing", place: "Near Bus Stand, Nagercoil", price: "₹4,500", facts: ["Wi-Fi · Food optional", "Students · Working professionals"] },
        alert: {
          avatar: "D",
          text: "Divya from Nagercoil is interested in your shared accommodation.",
          rows: [["Tenant profile", "Working professional"], ["Monthly budget", "Under ₹5,000"], ["Move-in preference", "Within 15 days"]],
          phone: "******6721",
        },
      },
    ],
  },

  form: {
    titleLines: ["Claim your", "free spot."],
    waitlistTitleLines: ["Join the", "waitlist."],
    counterSuffix: "free spots left",
    counterGone: "All 500 free spots taken",
    stepOf: (n: number) => `Step ${n} of 2`,
    name: { label: "Your name", placeholder: "Eg. Murugan" },
    phone: { label: "Phone number", placeholder: "10 digit number" },
    town: { label: "Property district", placeholder: "Choose your district", sheetTitle: "Your district?" },
    area: { label: "Property area / locality", placeholder: "Eg. Courtallam Road" },
    next: "Next",
    step1Title: "Basic information",
    step2Title: "Property information",
    location: {
      useMine: "Use my location",
      locating: "Getting exact location...",
      retry: "Try again",
      noFix: "Couldn't get a GPS fix. Move near a window or outside and try again, or type the area.",
      atProperty: "Use this while you're at the property.",
      rough: (km: number) =>
        `Your phone gave only a rough location (about ${km} km off). Turn on GPS / precise location and try again, or type the area.`,
      far: (km: number, town: string) =>
        `That location is about ${km} km from ${town}. Use this while you're at the property, or type the area.`,
      added: "Location added",
      denied: "Location not allowed. Type the area instead.",
      found: "Your property address",
      street: "Street",
      area: "Area",
      city: "City",
      district: "District",
      state: "State",
      pincode: "PIN code",
      note: "Found from your location. Tap any line to correct it.",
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
      town: "Choose your district",
      area: "Enter the area / locality",
      when: "Choose one",
      propertyType: "Choose the property type",
      configuration: "Choose the configuration",
      rentRange: "Choose the expected rent",
      date: "Choose a date from today, within a year",
      network: "Could not save. Check internet and try again.",
    },
    success: {
      title: (n: number) => `Done! Spot #${n} is yours.`,
      waitlistTitle: "Done! You are on the waitlist.",
      whatsapp: "You'll get a confirmation on WhatsApp.",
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
      titleLines: ["Tell us what", "you need."],
      name: { label: "Your name", placeholder: "Eg. Priya" },
      phone: { label: "Phone number", placeholder: "10 digit number" },
      town: { label: "Preferred district", placeholder: "Choose your district", sheetTitle: "Which district?" },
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
        town: "Choose your district",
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
        whatsapp: "We'll WhatsApp you when matching homes come up.",
        noWhatsapp: "We'll call you when matching homes come up.",
        openWhatsapp: "Open WhatsApp",
        waText: (name: string) => `Hi iFindHouse, I posted my house requirement. My name is ${name}.`,
      },
    },
    sticky: { label: "Homes without brokers", cta: "Post Requirement" },
  },

  sticky: {
    seatsSuffix: "free spots left",
    seatsGone: "Free spots over",
    cta: "Post Free",
    ctaGone: "Notify me",
  },
} as const;
