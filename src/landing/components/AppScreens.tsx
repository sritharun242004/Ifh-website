import Image from "next/image";

/** One real app screen per privacy step (captured from the Flutter app with sample Tenkasi data). */
const SCREENS = [
  { src: "/landing/app/owner-1-add-photos.webp", alt: "Your listing screen with an Add photos button" },
  { src: "/landing/app/owner-2-chosen-photos.webp", alt: "Photos screen showing the owner's chosen photos, the first one marked Cover" },
  { src: "/landing/app/owner-3-contact-hidden.webp", alt: "The listing as tenants see it: area only, and Owner contact is locked" },
  { src: "/landing/app/owner-4-verified-tenants.webp", alt: "Enquiries screen listing verified tenants" },
];

/** Phone showing the app screen for the active step; the others stay loaded so switching is instant. */
export function AppScreens({ step }: { step: number }) {
  return (
    <div className="app-phone">
      <span className="app-phone-island" aria-hidden="true" />
      <div className="app-phone-screens">
        {SCREENS.map((s, i) => (
          <Image
            key={s.src}
            className={`app-phone-screen${i === step ? " is-active" : ""}`}
            src={s.src}
            alt={i === step ? s.alt : ""}
            aria-hidden={i === step ? undefined : true}
            width={390}
            height={780}
            sizes="(min-width: 900px) 180px, 45vw"
          />
        ))}
      </div>
    </div>
  );
}
