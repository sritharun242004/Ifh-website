/* Everything an operator might need to change on the owner landing page, in one place.
   Copy (words on screen) lives in ./copy.ts. */

export const config = {
  /** Total free spots in the launch offer. The number left is always computed from real sign-ups. */
  seatTotal: 500,

  /** Town options for the form (keep "Other" last). */
  /** All 38 districts of Tamil Nadu, A–Z: the town / district picker in both forms. */
  districts: [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri",
    "Dindigul", "Erode", "Kallakurichi", "Kancheepuram", "Kanyakumari", "Karur",
    "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris",
    "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga",
    "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
    "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore",
    "Viluppuram", "Virudhunagar",
  ],
  /** Where we're launching: listed first in the picker. */
  launchDistricts: ["Tenkasi", "Tirunelveli", "Kanyakumari", "Thoothukudi"],

  /** WhatsApp number for the help link and "Open WhatsApp" button: country code + number, digits only.
   *  TODO(Madhan): replace with the real iFindHouse business number. */
  whatsappNumber: "918148261984",

  /** Starting value of the ₹ count-down in Section 2. */
  sampleMonthlyRent: 10000,

  /** How often the live counter refreshes while the tab is visible. */
  seatRefreshMs: 30_000,

  /** Hero picture: these photos take turns (with the matching messages in copy.hero.notes, same order).
   *  Drop `<slot>.webp` (or .avif / .jpg) into /public/landing/; picked up automatically.
   *  Wide (3:2) photos of good, ordinary Indian homes. Current files are free Pexels photos
   *  (Pexels licence: free for commercial use, no credit needed). */
  heroSlides: [
    // Real homes (Wikimedia Commons, CC BY / CC BY-SA) — ordinary houses and flats, not styled
    // show-flats. Credits: config.photoCredits + /photo-credits. focus = CSS object-position when cropped.
    // label = the kind of home, shown in the photo's top-left tag.
    { slot: "home-upstairs", label: "Upstairs portion", alt: "A two-storey house with an outside staircase to the upstairs portion, Anna Nagar, Chennai", focus: "50% 60%" },
    { slot: "home-courtallam", label: "Independent house", alt: "An independent house with a gate in Courtallam, Tenkasi district" },
    { slot: "home-flats", label: "Apartment", alt: "An apartment complex with low-rise blocks of flats in Chennai" },
    { slot: "home-two-storey", label: "3 BHK house", alt: "A two-storey family house with a balcony and a gate" },
    { slot: "home-gate", label: "Villa", alt: "A white independent house behind a gate in a residential street" },
    { slot: "home-small", label: "1 BHK house", alt: "A small single-storey house with a grille gate" },
  ],
  /** Attribution for the hero photos (required by their CC licences); shown on /photo-credits. */
  photoCredits: [
    { slot: "cat-shop", title: "Brite Fancy Centre (242842509).jpeg", author: "Francisco Anzola", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/", source: "https://commons.wikimedia.org/wiki/File:Brite_Fancy_Centre_(242842509).jpeg" },
    { slot: "home-upstairs", title: "History-of-Annanagar-Tower-Old-Style-House.jpg", author: "Destination8infinity", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/", source: "https://commons.wikimedia.org/wiki/File:History-of-Annanagar-Tower-Old-Style-House.jpg" },
    { slot: "home-courtallam", title: "Courtallam House - panoramio.jpg", author: "scivilian", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/", source: "https://commons.wikimedia.org/wiki/File:Courtallam_House_-_panoramio.jpg" },
    { slot: "home-flats", title: "Jain Nakshatra - panoramio.jpg", author: "JayakanthanG", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", source: "https://commons.wikimedia.org/wiki/File:Jain_Nakshatra_-_panoramio.jpg" },
    { slot: "home-two-storey", title: "Auroville house (6297365869).jpg", author: "Barry Pousman from New York, NY", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/", source: "https://commons.wikimedia.org/wiki/File:Auroville_house_(6297365869).jpg" },
    { slot: "home-gate", title: "Ananda Bhavanam - panoramio.jpg", author: "anandavarshi07", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/", source: "https://commons.wikimedia.org/wiki/File:Ananda_Bhavanam_-_panoramio.jpg" },
    { slot: "home-small", title: "ChamakunnuHouse1.jpg", author: "Jobyjohnkj at English Wikipedia", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", source: "https://commons.wikimedia.org/wiki/File:ChamakunnuHouse1.jpg" },
  ],
} as const;
