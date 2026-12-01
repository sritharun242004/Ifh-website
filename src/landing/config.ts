/* Everything an operator might need to change on the owner landing page, in one place.
   Copy (words on screen) lives in ./copy.ts. */

export const config = {
  /** Total free spots in the launch offer. The number left is always computed from real sign-ups. */
  seatTotal: 500,

  /** Town options for the form (keep "Other" last). */
  towns: ["Tenkasi", "Tirunelveli", "Kanyakumari", "Nagercoil", "Thoothukudi", "Other"],

  /** WhatsApp number for the help link and "Open WhatsApp" button: country code + number, digits only.
   *  TODO(Madhan): replace with the real iFindHouse business number. */
  whatsappNumber: "919952990508",

  /** Starting value of the ₹ count-down in Section 2. */
  sampleMonthlyRent: 10000,

  /** How often the live counter refreshes while the tab is visible. */
  seatRefreshMs: 30_000,

  /** Hero picture: these photos take turns (with the matching messages in copy.hero.notes, same order).
   *  Drop `<slot>.webp` (or .avif / .jpg) into /public/landing/; picked up automatically.
   *  Wide (3:2) photos of good, ordinary Indian homes. Current files are free Pexels photos
   *  (Pexels licence: free for commercial use, no credit needed). */
  heroSlides: [
    // focus (optional): which part of the photo stays in view when cropped, as CSS object-position
    { slot: "hero-3", alt: "A bright living room in a rented flat" },
    { slot: "hero-house", alt: "A two-storey house with red tiled roofs in Virudhunagar", focus: "50% 85%" },
    { slot: "hero-bedroom", alt: "A clean bedroom with a big window and tiled floor" },
    { slot: "hero-kitchen", alt: "An Indian kitchen with a black granite counter and gas stove" },
    { slot: "hero-living", alt: "A modern living room in a Coimbatore home" },
  ],
} as const;
