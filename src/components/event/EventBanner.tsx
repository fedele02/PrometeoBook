"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { eventAlt } from "@/lib/event";
import type { EventSettings } from "@/lib/types";
import { IconZoom } from "../Icons";
import { eventBookHref, eventHref } from "./eventText";
import { EVENT_TEXT, EventLightbox, useEventLive, type EventLang, ZoomHint } from "./EventPoster";

/**
 * Above the menu, only on the event's days: the poster small, with what it is and a clear
 * way to enlarge it. Tap the poster or the button to read it in full.
 */
export function EventBanner({ event, lang, bookingEnabled }: { event: EventSettings; lang: EventLang; bookingEnabled: boolean }) {
  const live = useEventLive(event);
  const [zoomed, setZoomed] = useState(false);
  const t = EVENT_TEXT[lang];
  if (!live) return null;

  return (
    <section aria-label={event.title || t.label} className="px-4 pb-10 pt-2 md:px-6 md:pb-14">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="mx-auto grid max-w-3xl grid-cols-[minmax(0,7rem)_1fr] items-center gap-3 min-[400px]:grid-cols-[minmax(0,9.5rem)_1fr] min-[400px]:gap-4 border border-gold/30 bg-ink-2 p-3 sm:grid-cols-[minmax(0,12rem)_1fr] sm:gap-6 sm:p-5 md:grid-cols-[minmax(0,16rem)_1fr]"
      >
        <button type="button" onClick={() => setZoomed(true)} aria-label={t.open} className="relative block cursor-zoom-in overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- same file as the popup and the zoom view: downloaded once */}
          <img src={event.image_url} alt={eventAlt(event, lang)} draggable={false} className="block h-auto w-full" />
          <ZoomHint text="" className="bottom-1.5 right-1.5 !min-h-8 !px-2" />
        </button>

        <div className="min-w-0">
          <p className="label text-[0.68rem] text-gold">{t.label}</p>
          {event.title && <h2 className="caps mt-2 break-words text-[1.05rem] min-[360px]:text-[1.15rem] min-[420px]:text-[1.35rem] leading-tight text-cream sm:text-[1.7rem]">{event.title}</h2>}
          {event.details && <p className="mt-2 text-[0.95rem] leading-snug text-cream/75 sm:text-base">{event.details}</p>}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={() => setZoomed(true)} className="btn btn-gold !min-h-12 cursor-pointer !px-2 !text-[0.72rem] min-[400px]:!px-4">
              <IconZoom className="hidden h-5 w-5 min-[400px]:block" /> {t.enlarge}
            </button>
            {bookingEnabled && event.dates.length > 0 && (
              <Link href={eventBookHref(event.slug)} className="btn btn-line !min-h-12 cursor-pointer !px-2 !text-[0.72rem] min-[400px]:!px-4">
                {t.bookSeat}
              </Link>
            )}
          </div>
          <Link href={eventHref(event.slug, lang)} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-gold underline underline-offset-4 hover:text-gold-light">
            {t.seeEvent}
          </Link>
        </div>
      </motion.div>

      <AnimatePresence>{zoomed && <EventLightbox event={event} lang={lang} onClose={() => setZoomed(false)} />}</AnimatePresence>
    </section>
  );
}
