import { copy } from "@/landing/copy";
import { RevealLines } from "./RevealLines";

const S = copy.tenant.steps;

/** Tenant mode, in place of the owner privacy story: how finding a home works, in 3 steps. */
export function TenantSteps() {
  return (
    <section className="tsteps only-tenant" aria-labelledby="tsteps-h">
      <RevealLines id="tsteps-h" className="h2" lines={S.titleLines} />
      <ol className="tsteps-list">
        {S.items.map((it, i) => (
          <li key={it.title} className="tsteps-item">
            <span className="tsteps-num" aria-hidden="true">
              {i + 1}
            </span>
            <span className="tsteps-body">
              <strong>{it.title}</strong>
              <span>{it.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="tsteps-trust">{S.trust}</p>
    </section>
  );
}
