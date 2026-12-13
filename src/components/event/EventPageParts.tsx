"use client";

import Link from "next/link";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { eventAlt } from "@/lib/event";
import type { EventSettings } from "@/lib/types";
import { EVENT_TEXT, eventBookHref, type EventLang } from "./eventText";
import { EventLightbox, useRomeToday, ZoomHint } from "./EventPoster";

/** The poster of the event page: tap to read it in full with the zoom view. */
export function EventPosterZoom({ event, lang }: { event: EventSettings; lang: EventLang }) {
  const [zoomed, setZoomed] = useState(false);
  const t = EVENT_TEXT[lang];
  return (
    <>
      <button type="button" onClick={() => setZoomed(true)} aria-label={t.open} className="relative mx-auto block w-full max-w-sm cursor-zoom-in border border-gold/30 md:max-w-none">
        {/* eslint-disable-next-line @next/next/no-img-element -- the poster file as uploaded, same one the zoom view uses */}
        <img src={event.image_url} alt={eventAlt(event, lang)} draggable={false} className="block h-auto w-full" />
        <ZoomHint text={t.tapToEnlarge} className="bottom-3 left-3" />
      </button>
      <AnimatePresence>{zoomed && <EventLightbox event={event} lang={lang} onClose={() => setZoomed(false)} />}</AnimatePresence>
    </>
  );
}

/**
 * The booking button, and the "event over" message once the last evening has passed (checked in
 * the browser with the Rome date, because the page is cached). On phones the button is also fixed
 * at the bottom, in the place of the site's phone bar (see MobileBar), so it is always in reach.
 */
export function EventActions({ event, lang, bookingEnabled }: { event: EventSettings; lang: EventLang; bookingEnabled: boolean }) {
  const today = useRomeToday();
  const t = EVENT_TEXT[lang];
  const over = today !== "" && event.dates.length > 0 && event.dates.every((d) => d < today);

  if (over) {
    return (
      <div className="mt-8 border border-gold/30 p-4" role="status">
        <p className="label text-[0.7rem] text-gold">{t.ended}</p>
        <p className="mt-2 text-cream/75">{t.endedNote}</p>
      </div>
    );
  }
  // an event with no evening yet (e.g. a poster saved before events had dates) cannot be booked online
  if (!bookingEnabled || event.dates.length === 0) return null;

  return (
    <>
      <Link href={eventBookHref(event.slug)} className="btn btn-gold mt-8 hidden w-full sm:w-auto md:inline-flex">
        {t.bookSeat}
      </Link>
      {/* data-mobile-bar: the cookie banner sits above it, like above the site's phone bar */}
      <div data-mobile-bar="past" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink pb-[env(safe-area-inset-bottom)] md:hidden">
        <Link href={eventBookHref(event.slug)} className="flex h-16 w-full items-center justify-center bg-gold text-sm font-semibold uppercase tracking-[0.16em] text-ink">
          {t.bookSeat}
        </Link>
      </div>
    </>
  );
}
