import type { Metadata } from "next";
import { config } from "@/landing/config";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Credits and licences for the home photographs used on iFindHouse.",
};

/** Attribution for the landing page's home photographs (Creative Commons licences). */
export default function PhotoCreditsPage() {
  return (
    <section className="container legal">
      <div className="legal-inner">
        <h1>Photo credits</h1>
        <p>
          The home photographs on our landing page are from Wikimedia Commons, shared by their
          photographers under Creative Commons licences. They show ordinary homes in Tamil Nadu and
          South India and are not listings on iFindHouse.
        </p>
        <ul>
          {config.photoCredits.map((c) => (
            <li key={c.slot}>
              <a href={c.source} target="_blank" rel="noopener noreferrer">
                {c.title}
              </a>{" "}
              by {c.author}, licensed under{" "}
              <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">
                {c.license}
              </a>
              . Resized and cropped for display.
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
