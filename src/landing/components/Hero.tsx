import { config } from "@/landing/config";
import { copy } from "@/landing/copy";
import { findSlotImage } from "@/landing/lib/slots";
import { HeroPicker } from "./HeroPicker";
import { type HeroSlide, HeroSlides } from "./HeroSlides";

/**
 * Section 1: one immersive canvas. The home photos fill it (slow drift, tap for the next one);
 * the copy sits at the bottom over a soft scrim, where the two questions are the choice itself
 * (owner / tenant) and the button follows the choice. Fits one phone screen.
 */
export function Hero() {
  const h = copy.hero;
  // Photo files are looked up on the server; the slides themselves run on the client.
  const slides: HeroSlide[] = config.heroSlides.map((s, i) => ({
    src: findSlotImage(s.slot),
    alt: s.alt,
    focus: "focus" in s ? s.focus : undefined,
    note: h.notes[i % h.notes.length],
  }));

  return (
    <section className="hero hero-x" aria-labelledby="hero-h">
      <div className="hx-canvas">
        <HeroSlides slides={slides} tag={h.photoTag} sizes="(min-width: 1024px) 1240px, 100vw" />
        <div className="hx-scrim" aria-hidden="true" />
        <HeroPicker />
      </div>
    </section>
  );
}
