/**
 * Google tag (Google Ads) and Google Tag Manager, loaded only after the visitor accepts the cookie banner.
 * Without NEXT_PUBLIC_GOOGLE_TAG_ID and NEXT_PUBLIC_GTM_ID nothing is loaded and the banner never appears.
 * Never passes guest data to Google: no name, phone or notes, and it never runs on personal links.
 */

export const GOOGLE_TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID?.trim() ?? "";
/** Google Tag Manager container (GTM-…): it loads the tags set up in its own console, with the same consent. */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";
/** Any Google tool set up: then the banner, the notices and "Preferenze cookie" appear. */
export const GOOGLE_TAGS = !!(GOOGLE_TAG_ID || GTM_ID);
const CONVERSION_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL?.trim() ?? "";

/** "granted": measurement and personalised ads. "measurement": only measurement. "denied": nothing. */
export type CookieChoice = "granted" | "measurement" | "denied";

const KEY = "prometeo-cookie-consent";
/** The choice is asked again after 6 months, as the Italian Garante's cookie guidelines expect. */
const MAX_AGE_MS = 183 * 24 * 60 * 60 * 1000;
/** Raise it when purposes or third parties change: everyone must be asked again. */
const CONSENT_VERSION = 2; // 2: Google Tag Manager added

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/* ---- the visitor's choice: an external store, so React can read it without hydration mismatches ---- */

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
let memoryChoice: CookieChoice | null = null; // private windows can block localStorage
let preferencesOpen = false;

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function readChoice(): CookieChoice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { choice?: unknown; at?: unknown; v?: unknown } | null;
    const valid = saved?.choice === "granted" || saved?.choice === "measurement" || saved?.choice === "denied";
    if (valid && saved.v === CONSENT_VERSION && typeof saved.at === "number" && Date.now() - saved.at < MAX_AGE_MS)
      return saved.choice as CookieChoice;
  } catch {}
  return memoryChoice;
}

export const arePreferencesOpen = () => preferencesOpen;

export function openPreferences() {
  preferencesOpen = true;
  notify();
}

export const closePreferences = () => {
  preferencesOpen = false;
  notify();
};

export function saveChoice(choice: CookieChoice) {
  const previous = readChoice();
  // a running tag can't be reconfigured or unloaded: drop its cookies and start again from a clean page
  const reload = previous !== null && previous !== "denied" && previous !== choice;
  // also after an expired or older-version choice: cookies left from an earlier consent go
  memoryChoice = choice;
  preferencesOpen = false;
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now(), v: CONSENT_VERSION }));
  } catch {}
  if (reload || choice === "denied") clearGoogleCookies();
  if (reload) {
    location.reload();
    return;
  }
  notify();
}

function clearGoogleCookies() {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    // _gcl_: Google Ads; _ga: Google Analytics, in case a tag added in Tag Manager ever sets it
    if (!name.startsWith("_gcl_") && !/^_ga($|_)/.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
  }
}

/* ---- the tag ---- */

/**
 * Booking and birthday links carry a private code. Overriding page_location is not enough:
 * gtag.js also sends the browser's real URL (`top`, `dl`), so on these pages it must send nothing.
 * next.config.ts adds `Referrer-Policy: no-referrer` to the same paths: keep the two lists aligned.
 */
export const isPrivatePath = (pathname: string) => /^\/(prenotazione|p|auguri)\//.test(pathname);

/** Safe to call more than once: only the first call prepares the queue that gtag.js reads. */
export function startGoogleTag(choice: CookieChoice) {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  // gtag.js only understands the `arguments` object, not an array
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
  // the banner covers advertising only: analytics stays denied
  window.gtag("consent", "update", {
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: choice === "granted" ? "granted" : "denied",
  });
  window.gtag("js", new Date());
  // Tag Manager starts its "page view" triggers from this event (Google's standard GTM snippet)
  if (GTM_ID) window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
}

export function sendPageView() {
  if (GOOGLE_TAG_ID) window.gtag?.("config", GOOGLE_TAG_ID);
}

/** A booking (or booking request) has been sent. Does nothing without consent or without the label. */
export function trackBookingConversion() {
  if (isPrivatePath(location.pathname) || !window.gtag) return;
  if (GOOGLE_TAG_ID && CONVERSION_LABEL) window.gtag("event", "conversion", { send_to: `${GOOGLE_TAG_ID}/${CONVERSION_LABEL}` });
  // for Tag Manager: a custom event its own tags can use as a trigger (no guest data)
  if (GTM_ID) window.dataLayer?.push({ event: "prenotazione_inviata" });
}
