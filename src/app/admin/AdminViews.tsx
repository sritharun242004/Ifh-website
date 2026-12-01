"use client";

import { useEffect, useState } from "react";
import Board from "./Board";
import Tenants from "./Tenants";

type View = "owners" | "tenants";

/** Owners | Tenants switch for the lead admin; remembers the last view in the URL hash. */
export default function AdminViews() {
  const [view, setView] = useState<View>("owners");
  useEffect(() => {
    if (location.hash === "#tenants") setView("tenants");
  }, []);
  const choose = (v: View) => {
    setView(v);
    history.replaceState(null, "", v === "tenants" ? "#tenants" : location.pathname);
  };
  return (
    <>
      <div className="segmented viewSwitch" role="tablist" aria-label="Leads">
        {(
          [
            ["owners", "Owners"],
            ["tenants", "Tenants"],
          ] as const
        ).map(([v, label]) => (
          <button key={v} role="tab" aria-selected={view === v} className={view === v ? "on" : ""} onClick={() => choose(v)}>
            {label}
          </button>
        ))}
      </div>
      {view === "owners" ? <Board /> : <Tenants />}
    </>
  );
}
