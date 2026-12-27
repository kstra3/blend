// Google Analytics 4 with Consent Mode v2.
//
// ┌──────────────────────────────────────────────────────────────────────┐
// │ TODO(Dimo): βάλε εδώ το Measurement ID της ιδιότητας GA4 (G-XXXXXXX). │
// │ Όσο μένει το placeholder, το gtag.js ΔΕΝ φορτώνεται, δεν εμφανίζεται  │
// │ banner cookies, και τα events γράφονται μόνο στο console (dev).      │
// └──────────────────────────────────────────────────────────────────────┘
export const GA_MEASUREMENT_ID = "G-XXXXXXXXXX";

const CONSENT_KEY = "blend-consent"; // "granted" | "denied"

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export const analyticsEnabled = () => /^G-[A-Z0-9]{6,}$/.test(GA_MEASUREMENT_ID) && GA_MEASUREMENT_ID !== "G-XXXXXXXXXX";

export function storedConsent(): "granted" | "denied" | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

let started = false;

/**
 * Loads gtag.js once, and only after the visitor has accepted statistics
 * cookies. Before that, nothing is sent to Google at all.
 */
export function initAnalytics() {
  if (started || typeof window === "undefined" || !analyticsEnabled()) return;
  if (storedConsent() !== "granted") return;
  started = true;

  window.dataLayer = window.dataLayer || [];
  // gtag must push the `arguments` object, not an array
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };

  const consent = "granted";
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: consent,
    wait_for_update: 500,
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, { anonymize_ip: true });

  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(s);
}

export function setConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* private mode */
  }
  if (value === "granted") initAnalytics();
  window.gtag?.("consent", "update", { analytics_storage: value });
}

/**
 * Sends a GA4 event. Event names used on the site:
 *   click_directions, click_phone, click_menu, click_wolt,
 *   click_instagram, click_tiktok, click_facebook
 * Each carries `link_location` (hero, sticky_bar, nav, menu, visit, footer).
 */
export function track(event: string, params: Record<string, string> = {}) {
  if (import.meta.env.DEV) console.info("[analytics]", event, params);
  window.gtag?.("event", event, params);
}

/**
 * One delegated listener for every element with data-track="…".
 * Optional data-track-loc="…" becomes the link_location parameter.
 */
let bound = false;

export function bindTrackedClicks() {
  if (bound || typeof document === "undefined") return;
  bound = true;
  document.addEventListener(
    "click",
    (e) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      const params: Record<string, string> = {};
      if (el.dataset.trackLoc) params.link_location = el.dataset.trackLoc;
      const href = el.getAttribute("href");
      if (href) params.link_url = href;
      track(`click_${el.dataset.track}`, params);
    },
    { capture: true },
  );
}
