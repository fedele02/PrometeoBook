"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { GOOGLE_TAG_ID, readChoice, subscribeConsent } from "@/lib/google-tag";
import { eventAlt } from "@/lib/event";
import type { EventSettings } from "@/lib/types";
import { IconClose } from "../Icons";
import { EVENT_TEXT, EventLightbox, OPEN_EVENT, useDialog, useEventLive, ZoomHint, type EventLang } from "./EventPoster";

const SEEN = "prometeo-event-popup";

const seenBefore = (key: string) => {
  try {
    return sessionStorage.getItem(SEEN) === key;
  } catch {
    return false;
  }
};
const markSeen = (key: string) => {
  try {
    sessionStorage.setItem(SEEN, key);
  } catch {
    /* private mode: it may open again on the next page load, nothing worse */
  }
};

/**
 * The poster as a popup when someone enters the site: home page only, once per visit,
 * after the cookie choice (never two layers at once), closable, and only on the event's days.
 * The bar at the top of the site opens it again on any page (OPEN_EVENT).
 */
export function EventPopup({ event, bookingEnabled }: { event: EventSettings; bookingEnabled: boolean }) {
  const pathname = usePathname();
  const live = useEventLive(event);
  const choice = useSyncExternalStore(subscribeConsent, readChoice, () => "server" as const);
  const cookiesDecided = !GOOGLE_TAG_ID || (choice !== "server" && choice !== null);
  const [loaded, setLoaded] = useState(false);
  // the page it was opened on: leaving that page closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const lang: EventLang = pathname === "/en" || pathname.startsWith("/en/") ? "en" : "it";
  const key = `${event.image_url}|${event.from}|${event.to}`;
  const eligible = event.popup && live && pathname === "/" && cookiesDecided;

  // the picture is fetched first, so the popup never opens empty or jumps
  useEffect(() => {
    if (!event.popup || !live || !event.image_url) return;
    const img = new window.Image();
    img.onload = () => setLoaded(true);
    img.src = event.image_url;
  }, [event.popup, event.image_url, live]);

  useEffect(() => {
    if (!eligible || !loaded || seenBefore(key)) return;
    const id = setTimeout(() => {
      markSeen(key);
      setOpenOn("/");
    }, 700);
    return () => clearTimeout(id);
  }, [eligible, loaded, key]);

  // asked again from the bar at the top: open now, wherever the visitor is
  useEffect(() => {
    if (!live) return;
    const onOpen = () => {
      markSeen(key);
      setZoomed(false);
      setOpenOn(location.pathname);
    };
    addEventListener(OPEN_EVENT, onOpen);
    return () => removeEventListener(OPEN_EVENT, onOpen);
  }, [live, key]);

  const close = useCallback(() => setOpenOn(null), []);
  // a link or the back button took the visitor elsewhere: the popup goes away with the page
  const shown = openOn !== null && openOn === pathname;

  return (
    <>
      <AnimatePresence>
        {shown && !zoomed && <Popup event={event} lang={lang} bookingEnabled={bookingEnabled} onClose={close} onZoom={() => setZoomed(true)} />}
      </AnimatePresence>
      <AnimatePresence>{shown && zoomed && <EventLightbox event={event} lang={lang} onClose={() => setZoomed(false)} />}</AnimatePresence>
    </>
  );
}

function Popup({
  event,
  lang,
  bookingEnabled,
  onClose,
  onZoom,
}: {
  event: EventSettings;
  lang: EventLang;
  bookingEnabled: boolean;
  onClose: () => void;
  onZoom: () => void;
}) {
  const t = EVENT_TEXT[lang];
  useDialog(true, onClose);
  return (
    <div className="fixed inset-0 z-[65] grid place-items-center p-3 md:p-8">
      <motion.div className="absolute inset-0 bg-black/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={event.title || t.label}
        className="relative flex max-h-[calc(100dvh-1.5rem)] w-fit max-w-full flex-col overflow-hidden border border-gold/30 bg-ink-2 shadow-2xl"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          autoFocus
          className="absolute right-2 top-2 z-10 grid h-11 w-11 cursor-pointer place-items-center bg-black/70 text-cream transition-colors hover:bg-black"
        >
          <IconClose className="h-5 w-5" />
        </button>

        <button type="button" onClick={onZoom} aria-label={t.open} className="relative block min-h-0 cursor-zoom-in">
          {/* eslint-disable-next-line @next/next/no-img-element -- already fetched above, same file as the zoom view */}
          <img
            src={event.image_url}
            alt={eventAlt(event, lang)}
            draggable={false}
            className="mx-auto block max-h-[calc(100dvh-9.5rem)] w-auto max-w-[calc(100vw-1.5rem)] object-contain md:max-h-[calc(100dvh-11.5rem)] md:max-w-[min(30rem,calc(100vw-4rem))]"
          />
          <ZoomHint text={t.tapToEnlarge} className="bottom-3 left-3" />
        </button>

        <div className="grid shrink-0 grid-cols-2 gap-2 p-3">
          <button type="button" onClick={onZoom} className="btn btn-line !min-h-12 cursor-pointer !px-2 !text-[0.72rem]">
            {t.enlarge}
          </button>
          {bookingEnabled ? (
            <Link href="/prenota" onClick={onClose} className="btn btn-gold !min-h-12 cursor-pointer !px-2 !text-[0.72rem]">
              {t.book}
            </Link>
          ) : (
            <button type="button" onClick={onClose} className="btn btn-gold !min-h-12 cursor-pointer !px-2 !text-[0.72rem]">
              {t.close}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
