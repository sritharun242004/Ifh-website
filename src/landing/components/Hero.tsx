import { config } from "@/landing/config";
import { copy } from "@/landing/copy";
import { findSlotImage } from "@/landing/lib/slots";
import { HeroPicker } from "./HeroPicker";
import { type HeroSlide, HeroSlides } from "./HeroSlides";

/**
 * Section 1: both questions, an Owner | Tenant switch and one button on the left; the home-photo
 * carousel (with its message card) on the right, below the copy on phones.
 */
export function Hero() {
  const h = copy.hero;
  // Photo files are looked up on the server; the slides themselves run on the client.
  const slides: HeroSlide[] = config.heroSlides.map((s, i) => ({
    src: findSlotImage(s.slot),
    alt: s.alt,
    label: s.label,
    focus: "focus" in s ? s.focus : undefined,
    note: h.notes[i % h.notes.length],
  }));

  return (
    <section className="hero hero-app" aria-labelledby="hero-h">
      <div className="ha-canvas">
        <HeroPicker />
        <HeroSlides slides={slides} tag={h.photoTag} sizes="(min-width: 1024px) 560px, 92vw" />
      </div>
    </section>
  );
}
