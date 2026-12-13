"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { eventAlt, eventNextDate } from "@/lib/event";
import type { EventSettings } from "@/lib/types";
import { IconArrow } from "../Icons";
import { countdownLabel, datesSummary, EVENT_TEXT, eventBookHref, eventHref, eventLimited, eventPrice } from "./eventText";
import { useLiveEvents, useRomeToday } from "./EventPoster";

/**
 * Home, right under the cover photo: the events on today, big. One event is a single block;
 * two or more become a horizontal scroll-snap strip with arrows and dots (keyboard: arrow keys).
 * Pages are cached, so which events are live is decided in the browser, with the Rome date.
 */
export function EventHero({ events, bookingEnabled }: { events: EventSettings[]; bookingEnabled: boolean }) {
  const live = useLiveEvents(events);
  const today = useRomeToday();
  const lang = "it" as const;
  const t = EVENT_TEXT[lang];
  const track = useRef<HTMLUListElement>(null);
  const [scrolled, setScrolled] = useState(0);
  const n = live.length;
  // fewer events than before: the index may point past the end
  const active = Math.min(scrolled, Math.max(0, n - 1));

  // which card is in view, from the scroll position
  const onScroll = useCallback(() => {
    const el = track.current;
    if (el && el.clientWidth) setScrolled(Math.round(el.scrollLeft / el.clientWidth));
  }, []);

  const go = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: Math.max(0, i) * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }, []);

  if (n === 0) return null;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(Math.min(n - 1, active + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(Math.max(0, active - 1));
    }
  };

  return (
    <section
      aria-roledescription={n > 1 ? "carousel" : undefined}
      aria-label={t.carousel}
      className="overflow-hidden border-b border-gold/20 bg-ink-2 py-10 md:py-16"
    >
      <ul
        ref={track}
        onScroll={onScroll}
        onKeyDown={n > 1 ? onKey : undefined}
        tabIndex={n > 1 ? 0 : undefined}
        aria-label={n > 1 ? t.carousel : undefined}
        className="no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold motion-reduce:scroll-auto"
      >
        {live.map((e, i) => {
          const price = eventPrice(e);
          const countdown = eventNextDate(e, today) ? countdownLabel(e, today, lang) : "";
          // cards out of view are not reachable by keyboard: the arrows and dots move the strip
          const tab = n > 1 && i !== active ? -1 : undefined;
          return (
            <li
              key={e.id}
              aria-roledescription={n > 1 ? "slide" : undefined}
              aria-label={n > 1 ? t.slide(i + 1, n) : undefined}
              className="w-full shrink-0 snap-center px-6 md:px-10"
            >
              <article className="mx-auto grid max-w-5xl items-center gap-6 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12">
                <Link
                  href={eventHref(e.slug, lang)}
                  tabIndex={tab}
                  aria-label={`${t.seeEvent}: ${e.title}`}
                  className="mx-auto block w-full max-w-[19rem] border border-gold/30 md:max-w-none"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- the poster file as uploaded, same one the popup and the zoom view use */}
                  <img src={e.image_url} alt={eventAlt(e, lang)} draggable={false} className="block h-auto max-h-[60svh] w-full object-contain md:max-h-[70svh]" />
                </Link>

                <div className="min-w-0 text-center md:text-left">
                  <p className="label flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[0.7rem] text-gold md:justify-start">
                    {t.label}
                    {eventLimited(e) && <span className="border border-gold/60 px-2 py-1 text-[0.62rem]">{t.limited}</span>}
                  </p>
                  {e.title && <h2 className="caps mt-3 break-words text-[2rem] leading-[1.05] text-cream md:text-[3.2rem]">{e.title}</h2>}
                  {e.details && <p className="mt-3 text-[1.02rem] leading-snug text-cream/75">{e.details}</p>}

                  <dl className="mt-5 space-y-1 text-[0.98rem]">
                    <div>
                      <dt className="sr-only">{t.when}</dt>
                      <dd className="font-semibold text-cream">{datesSummary(e, today, lang)}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">{t.service}</dt>
                      <dd className="text-cream/75">
                        {t.services[e.service]}
                        {price && (
                          <>
                            {" · "}
                            <span className="text-gold">
                              {price} {t.perPerson}
                            </span>
                          </>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {countdown && <p className="font-serif mt-5 text-[1.5rem] italic leading-tight text-gold md:text-[1.8rem]">{countdown}</p>}

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
                    <Link href={eventHref(e.slug, lang)} tabIndex={tab} className="btn btn-gold w-full sm:w-auto">
                      {t.seeMenu}
                    </Link>
                    {bookingEnabled && e.dates.length > 0 && (
                      <Link href={eventBookHref(e.slug)} tabIndex={tab} className="btn btn-line w-full text-cream sm:w-auto">
                        {t.bookSeat}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {n > 1 && (
        <div className="mt-6 flex items-center justify-center gap-1">
          <button
            type="button"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label={t.prev}
            className="grid h-11 w-11 cursor-pointer place-items-center text-cream transition-colors hover:text-gold disabled:cursor-default disabled:opacity-30"
          >
            <IconArrow className="h-5 w-5 rotate-180" />
          </button>
          {live.map((e, i) => (
            <button
              key={e.id}
              type="button"
              onClick={() => go(i)}
              aria-label={t.goTo(i + 1)}
              aria-current={i === active ? "true" : undefined}
              className="grid h-11 w-8 cursor-pointer place-items-center"
            >
              <span className={`block h-2 transition-[width,background-color] duration-300 ${i === active ? "w-6 bg-gold" : "w-2 bg-cream/40"}`} />
            </button>
          ))}
          <button
            type="button"
            onClick={() => go(active + 1)}
            disabled={active === n - 1}
            aria-label={t.next}
            className="grid h-11 w-11 cursor-pointer place-items-center text-cream transition-colors hover:text-gold disabled:cursor-default disabled:opacity-30"
          >
            <IconArrow className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
