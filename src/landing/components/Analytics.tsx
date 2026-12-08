"use client";

import { useEffect } from "react";
import { startAnalytics } from "@/landing/lib/analytics";

/** Starts the anonymous visit analytics for this page view (see lib/analytics). Renders nothing. */
export function Analytics() {
  useEffect(() => {
    startAnalytics();
  }, []);
  return null;
}
