"use client";

import { useEffect } from "react";
import { track } from "./analytics";

/** Records every "Reserve my seat" CTA click (links to #register) with where on the page it was clicked. */
export default function CtaTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href="#register"]');
      if (a) track("workshop_cta_click", { location: a.getAttribute("data-cta") || "page" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
