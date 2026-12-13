"use client";

import Link from "next/link";
import { eventAlt } from "@/lib/event";
import type { EventSettings } from "@/lib/types";
import { IconArrow } from "../Icons";
import { EventBanner } from "./EventBanner";
import { countdownLabel, datesSummary, EVENT_TEXT, eventHref, eventLimited, eventPrice } from "./eventText";
import { useLiveEvents, useRomeToday, type EventLang } from "./EventPoster";

/**
 * Above the menu: one live event keeps the big card (EventBanner); two or more become a compact
 * list of cards, each leading to its own page. Which events are live is decided in the browser.
 */
export function EventsAboveMenu({ events, lang, bookingEnabled }: { events: EventSettings[]; lang: EventLang; bookingEnabled: boolean }) {
  const live = useLiveEvents(events);
  const today = useRomeToday();
  const t = EVENT_TEXT[lang];
  if (live.length === 0) return null;
  if (live.length === 1) return <EventBanner event={live[0]} lang={lang} bookingEnabled={bookingEnabled} />;

  return (
    <section aria-label={t.carousel} className="px-4 pb-10 pt-2 md:px-6 md:pb-14">
      <ul className="mx-auto grid max-w-3xl gap-3">
        {live.map((e) => {
          const price = eventPrice(e);
          const countdown = countdownLabel(e, today, lang);
          return (
            <li key={e.id}>
              <Link
                href={eventHref(e.slug, lang)}
                className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 border border-gold/30 bg-ink-2 p-3 transition-colors hover:border-gold min-[400px]:grid-cols-[5.5rem_1fr_auto] min-[400px]:gap-4 sm:p-4"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- same poster file the popup and the page use */}
                <img src={e.image_url} alt={eventAlt(e, lang)} draggable={false} className="block h-auto max-h-28 w-full object-contain" />
                <span className="min-w-0">
                  <span className="label block text-[0.62rem] text-gold">
                    {t.label}
                    {eventLimited(e) && <> · {t.limited}</>}
                  </span>
                  <span className="caps mt-1 block break-words text-[1.05rem] leading-tight text-cream min-[420px]:text-[1.2rem]">{e.title || t.label}</span>
                  <span className="mt-1 block text-[0.88rem] leading-snug text-cream/75">
                    {datesSummary(e, today, lang)} · {t.services[e.service]}
                    {price && ` · ${price}`}
                  </span>
                  {countdown && <span className="mt-1 block text-[0.85rem] italic text-gold">{countdown}</span>}
                </span>
                <IconArrow className="h-5 w-5 text-gold" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
