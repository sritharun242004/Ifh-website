"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Which landing page the shared forms are on. "v1" is the original page (www.ifindhouse.in);
 * "v2" is the client's alternative layout (/v2): tenant area tags and the rich "posted" cards.
 */
type Variant = "v1" | "v2";
const VariantContext = createContext<Variant>("v1");

export const useVariant = () => useContext(VariantContext);

export function VariantProvider({ variant, children }: { variant: Variant; children: ReactNode }) {
  return <VariantContext.Provider value={variant}>{children}</VariantContext.Provider>;
}
