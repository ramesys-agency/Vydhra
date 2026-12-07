// GA4 events for the workshop funnel. The GA4 tag (G-DLWXJCRDM9) is loaded in src/app/layout.tsx.
//
// Funnel: workshop_cta_click → form_start → form_error → begin_checkout → purchase
// `purchase` is the ONLY paid-registration conversion. It fires on the success page, only after the backend
// has verified the Razorpay payment, and at most once per payment id.

import { WORKSHOP } from "./workshop.config";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const ITEM = {
  item_id: WORKSHOP.courseSlug,
  item_name: WORKSHOP.title,
  item_category: "Workshop",
  price: WORKSHOP.price,
  quantity: 1,
};

export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, { workshop: WORKSHOP.shortTitle, ...params });
}

export function trackBeginCheckout(value: number) {
  track("begin_checkout", { currency: "INR", value, items: [{ ...ITEM, price: value }] });
}

/** Fires `purchase` once per verified payment id, even if the success page is reloaded. */
export function trackPurchaseOnce(transactionId: string, value: number) {
  if (typeof window === "undefined" || !transactionId) return;
  const key = `ga_purchase_${transactionId}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {
    // Storage blocked: still record the purchase once for this page view.
  }
  track("purchase", {
    transaction_id: transactionId,
    currency: "INR",
    value,
    items: [{ ...ITEM, price: value }],
  });
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"];
const UTM_STORE = "workshop_utm";

/** Keeps the landing URL's campaign parameters for the whole visit (they are lost after in-page navigation). */
export function captureUtm(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const fromUrl: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const v = params.get(k);
    if (v) fromUrl[k] = v.slice(0, 100);
  }
  try {
    if (Object.keys(fromUrl).length > 0) {
      sessionStorage.setItem(UTM_STORE, JSON.stringify(fromUrl));
      return fromUrl;
    }
    return JSON.parse(sessionStorage.getItem(UTM_STORE) || "{}");
  } catch {
    return fromUrl;
  }
}
