"use client";

import Image from "next/image";
import { copy } from "@/landing/copy";
import { useMode } from "./ModeProvider";

const PH = copy.hero.phone;

/** A phone showing the real app screen for the chosen side, with two message bubbles beside it. */
export function HeroPhone() {
  const { mode } = useMode();
  const side = PH[mode];
  return (
    <div className="ha-visual">
      <div className="ha-glow" aria-hidden="true" />
      <div className="ha-phone">
        <span className="ha-island" aria-hidden="true" />
        <div className="ha-screens">
          {(["owner", "tenant"] as const).map((m) => (
            <Image
              key={m}
              className={`ha-screen${m === mode ? " is-active" : ""}`}
              src={PH[m].screen}
              alt={m === mode ? PH[m].alt : ""}
              aria-hidden={m === mode ? undefined : true}
              width={390}
              height={780}
              priority={m === "owner"}
              sizes="(min-width: 1024px) 300px, 250px"
            />
          ))}
        </div>
      </div>
      {side.bubbles.map((b, i) => (
        <div key={`${mode}-${i}`} className={`ha-bubble ha-bubble--${i + 1}`} aria-hidden="true">
          <span className="ha-bubble-avatar">{b.avatar}</span>
          <span className="ha-bubble-text">
            <strong>{b.title}</strong>
            <span>{b.meta}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
