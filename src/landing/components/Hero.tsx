import { HeroPhone } from "./HeroPhone";
import { HeroPicker } from "./HeroPicker";

/**
 * Section 1, app-style: both questions, an Owner | Tenant switch and one button on the left;
 * a phone with the real iFindHouse screen for the chosen side on the right (below on phones).
 */
export function Hero() {
  return (
    <section className="hero hero-app" aria-labelledby="hero-h">
      <div className="ha-canvas">
        <HeroPicker />
        <HeroPhone />
      </div>
    </section>
  );
}
