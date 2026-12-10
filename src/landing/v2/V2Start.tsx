"use client";

import { ArrowRight, House, Search } from "lucide-react";
import { v2 } from "./copy";
import { ListingsLeft, useOpenForm } from "./V2Top";

/** Section 2 footer: "Your Next Rental Connection Starts Here." and the two ways in. */
export function V2Start() {
  const S = v2.start;
  const openForm = useOpenForm();
  return (
    <section className="v2-wrap" aria-labelledby="v2-start-h">
      <div className="v2-start">
        <h2 id="v2-start-h" className="v2-start-h">
          {S.title}
          <span>{S.title2}</span>
        </h2>
        <p className="v2-start-sub">{S.sub}</p>
        <ListingsLeft suffix={S.listingsLeft} className="v2-left-pill" />
        <hr />
        <p className="v2-start-help">{S.help}</p>
        <div className="v2-start-cards">
          <button type="button" className="v2-pick is-dark" data-track="cta_click" onClick={() => openForm("owner")}>
            <House aria-hidden="true" />
            <b>{S.owner.title}</b>
            <span>{S.owner.body}</span>
            <em>
              {S.owner.cta} <ArrowRight aria-hidden="true" />
            </em>
          </button>
          <button type="button" className="v2-pick" data-track="cta_click" onClick={() => openForm("tenant")}>
            <Search aria-hidden="true" />
            <b>{S.tenant.title}</b>
            <span>{S.tenant.body}</span>
            <em>
              {S.tenant.cta} <ArrowRight aria-hidden="true" />
            </em>
          </button>
        </div>
      </div>
    </section>
  );
}
