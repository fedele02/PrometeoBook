"use client";

import Link from "next/link";
import Script from "next/script";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  arePreferencesOpen,
  closePreferences,
  type CookieChoice,
  GOOGLE_TAG_ID,
  GOOGLE_TAGS,
  GTM_ID,
  isPrivatePath,
  openPreferences,
  readChoice,
  saveChoice,
  sendPageView,
  startGoogleTag,
  subscribeConsent,
} from "@/lib/google-tag";

// da approvare: testi scritti da noi sulla base di cosa fa il tag (src/lib/google-tag.ts)
const TEXT = {
  it: {
    body: "Usiamo cookie tecnici e, solo con il tuo consenso, cookie pubblicitari di Google per misurare le prenotazioni dagli annunci e mostrarti i nostri annunci altrove. Con la X continui senza.",
    privacy: "Informativa",
    notice: "/cookie",
    customize: "Personalizza",
    accept: "Accetta",
    reject: "Rifiuta",
    close: "Chiudi e continua senza cookie pubblicitari",
    measurement: "Misurare le prenotazioni che arrivano dai nostri annunci",
    personalised: "Mostrarti i nostri annunci su altri siti e app",
    save: "Salva le scelte",
  },
  en: {
    body: "We use technical cookies and, only with your consent, Google advertising cookies to measure bookings from our ads and show you our ads elsewhere. The X continues without them.",
    privacy: "Cookie notice",
    notice: "/en/cookie",
    customize: "Customise",
    accept: "Accept",
    reject: "Reject",
    close: "Close and continue without advertising cookies",
    measurement: "Measure bookings that come from our ads",
    personalised: "Show you our ads on other sites and apps",
    save: "Save choices",
  },
};

/** Banner and Google tag together: the script exists only after consent. Public site only. */
export function CookieConsent() {
  const choice = useSyncExternalStore(subscribeConsent, readChoice, () => "server" as const);
  const reopened = useSyncExternalStore(subscribeConsent, arePreferencesOpen, () => false);
  const pathname = usePathname();
  const tagChoice = choice === "granted" || choice === "measurement" ? choice : null;
  const active = tagChoice !== null && !isPrivatePath(pathname);

  useEffect(() => {
    if (!GOOGLE_TAGS || !active || !tagChoice) return;
    startGoogleTag(tagChoice);
    sendPageView();
  }, [active, tagChoice, pathname]);

  if (!GOOGLE_TAGS) return null;

  return (
    <>
      {active && GOOGLE_TAG_ID && <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GOOGLE_TAG_ID)}`} />}
      {active && GTM_ID && <Script src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`} />}
      {(choice === null || reopened) && (
        <Banner
          t={pathname.startsWith("/en") ? TEXT.en : TEXT.it}
          // the X closes without consent; reopened later, it just keeps the choice already made
          onClose={() => (choice === null ? saveChoice("denied") : closePreferences())}
          initial={tagChoice}
        />
      )}
    </>
  );
}

function Banner({ t, onClose, initial }: { t: typeof TEXT.it; onClose: () => void; initial: CookieChoice | null }) {
  const ref = useRef<HTMLElement>(null);
  const [customizing, setCustomizing] = useState(false);
  const [measurement, setMeasurement] = useState(initial !== null);
  const [personalised, setPersonalised] = useState(initial === "granted");

  // publishes the height, so that on phones nothing stays stuck under the banner (globals.css)
  useEffect(() => {
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty("--cookie-banner-h", `${ref.current?.offsetHeight ?? 0}px`));
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--cookie-banner-h");
    };
  }, []);

  const save = () => saveChoice(personalised ? "granted" : measurement ? "measurement" : "denied");
  const link = "cursor-pointer whitespace-nowrap underline underline-offset-4 hover:text-gold";
  const option = "flex min-h-11 cursor-pointer items-center gap-3 py-1 leading-snug";

  return (
    <motion.section
      ref={ref}
      aria-label="Cookie"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="cookie-banner fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto border-t border-line bg-ink px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 text-cream transition-[bottom] duration-500 md:inset-x-auto md:bottom-6 md:right-6 md:w-[28rem] md:border md:p-6"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t.close}
        title={t.close}
        className="float-right mb-1 ml-3 flex h-11 w-11 cursor-pointer items-center justify-center border border-current transition-colors hover:bg-cream hover:text-ink"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
      </button>
      <p className="text-[0.9375rem] leading-snug text-cream/80">
        {t.body}{" "}
        <Link href={t.notice} className={link}>
          {t.privacy}
        </Link>
        {" · "}
        <button type="button" aria-expanded={customizing} onClick={() => setCustomizing((v) => !v)} className={link}>
          {t.customize}
        </button>
      </p>

      {customizing && (
        <div className="clear-both mt-2 text-[0.9375rem] text-cream/90">
          <label className={option}>
            <input
              type="checkbox"
              checked={measurement || personalised}
              onChange={(e) => {
                setMeasurement(e.target.checked);
                if (!e.target.checked) setPersonalised(false);
              }}
              className="h-5 w-5 shrink-0 accent-[var(--color-gold)]"
            />
            {t.measurement}
          </label>
          <label className={option}>
            <input
              type="checkbox"
              checked={personalised}
              onChange={(e) => setPersonalised(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-[var(--color-gold)]"
            />
            {t.personalised}
          </label>
          <button type="button" onClick={save} className="btn btn-line mt-2 !min-h-11 w-full cursor-pointer !px-2">
            {t.save}
          </button>
        </div>
      )}

      {/* the same weight on purpose: refusing must be as easy as accepting */}
      <div className="clear-both mt-3 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => saveChoice("denied")} className="btn btn-line !min-h-11 cursor-pointer !px-2">
          {t.reject}
        </button>
        <button type="button" onClick={() => saveChoice("granted")} className="btn btn-line !min-h-11 cursor-pointer !px-2">
          {t.accept}
        </button>
      </div>
    </motion.section>
  );
}

/** Footer link: the visitor can change their mind at any time. */
export function CookiePreferencesButton({ className = "cursor-pointer py-2 hover:text-cream" }: { className?: string }) {
  const pathname = usePathname();
  if (!GOOGLE_TAGS) return null;
  return (
    <button type="button" onClick={openPreferences} className={className}>
      {pathname.startsWith("/en") ? "Cookie preferences" : "Preferenze cookie"}
    </button>
  );
}
