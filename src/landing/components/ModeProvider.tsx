"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { trackCustom } from "@/landing/lib/pixel";

export type Mode = "owner" | "tenant";
type Ctx = { mode: Mode; setMode: (m: Mode) => void };
const ModeContext = createContext<Ctx>({ mode: "owner", setMode: () => {} });
export const useMode = () => useContext(ModeContext);

/**
 * Owner / tenant mode for the whole landing page. Both versions of each section are rendered on
 * the server (the page stays static); `data-mode` on this wrapper decides which one shows via CSS
 * (`.only-owner` / `.only-tenant`). `?mode=tenant` opens tenant mode (for tenant ads) — read before
 * paint, under the opening intro, so there is no flash.
 */
export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>("owner");
  // After a hand switch the opening intro is long over: entrance animations play without its delay.
  const [switched, setSwitched] = useState(false);

  useLayoutEffect(() => {
    if (new URLSearchParams(location.search).get("mode") === "tenant") setModeState("tenant");
  }, []);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    setSwitched(true);
    const url = new URL(location.href);
    if (m === "tenant") url.searchParams.set("mode", "tenant");
    else url.searchParams.delete("mode");
    history.replaceState(null, "", url);
    trackCustom("ModeSwitch", { mode: m });
  }, []);

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      <div className="mode-root" data-mode={mode} data-switched={switched ? "" : undefined}>
        {children}
      </div>
    </ModeContext.Provider>
  );
}
