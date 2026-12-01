import Image from "next/image";
import { copy } from "@/landing/copy";
import { RevealLines } from "./RevealLines";

const S = copy.tenant.steps;

/** The app screen for each step (exported from the app design file, 390 x 780 pt at 2x). */
const SCREENS = [
  { src: "/landing/app/tenant-1-enquire.webp", alt: "App screen: tell the owner you're interested, with name, mobile number and move-in date" },
  { src: "/landing/app/tenant-2-homes.webp", alt: "App screen: a list of rental homes with photos, ratings and monthly rent" },
  { src: "/landing/app/tenant-3-owner.webp", alt: "App screen: owner contact unlocked, with Call owner and WhatsApp buttons" },
];

/** Tenant mode, in place of the owner privacy story: how finding a home works, in 3 app screens. */
export function TenantSteps() {
  return (
    <section className="tsteps only-tenant" aria-labelledby="tsteps-h">
      <RevealLines id="tsteps-h" className="h2" lines={S.titleLines} />
      <ol className="tsteps-list">
        {S.items.map((it, i) => (
          <li key={it.title} className="tsteps-item">
            <div className="app-phone">
              <span className="app-phone-island" aria-hidden="true" />
              <Image
                className="app-phone-screen"
                src={SCREENS[i].src}
                alt={SCREENS[i].alt}
                width={390}
                height={780}
                sizes="(min-width: 900px) 220px, 60vw"
              />
            </div>
            <div className="tsteps-text">
              <span className="tsteps-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="tsteps-body">
                <strong>{it.title}</strong>
                <span>{it.text}</span>
              </span>
            </div>
          </li>
        ))}
      </ol>
      <p className="tsteps-trust">{S.trust}</p>
    </section>
  );
}
