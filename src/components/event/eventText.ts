import { eventNextDate, eventServices, type EventSlot } from "@/lib/event";
import { euro } from "@/lib/site";
import { capitalize, formatDateLong, formatDateLongEn } from "@/lib/time";
import type { EventSettings } from "@/lib/types";

export type EventLang = "it" | "en";

/** Plain module (no "use client"): server pages and client components read the same words. */
export const EVENT_TEXT = {
  it: {
    label: "Evento",
    enlarge: "Ingrandisci",
    tapToEnlarge: "Tocca per ingrandire",
    open: "Ingrandisci la locandina",
    close: "Chiudi",
    book: "Prenota un tavolo",
    bookSeat: "Prenota il tuo posto",
    seeMenu: "Scopri il menù",
    howTo: "Pizzica con due dita o tocca due volte per ingrandire",
    zoomIn: "Ingrandisci",
    zoomOut: "Riduci",
    posterFor: "Locandina",
    seePoster: "Guarda la locandina",
    seeEvent: "Scopri l'evento",
    limited: "Posti limitati",
    limitedNote: "I posti per questo evento sono limitati: prenota per essere sicuro di esserci.",
    today: "È oggi",
    oneDay: "Manca 1 giorno",
    days: (n: number) => `Mancano ${n} giorni`,
    perPerson: "a persona",
    when: "Quando",
    service: "Servizio",
    price: "Prezzo",
    menu: "Il menù",
    ended: "Evento concluso",
    endedNote: "Le serate di questo evento sono passate.",
    allEvents: "Gli eventi",
    carousel: "Eventi in programma",
    slide: (i: number, n: number) => `Evento ${i} di ${n}`,
    prev: "Evento precedente",
    next: "Evento successivo",
    goTo: (i: number) => `Vai all'evento ${i}`,
    nights: (n: number) => `${n} serate`,
    home: "Home",
    services: { lunch: "Pranzo", dinner: "Cena", both: "Pranzo e cena" },
  },
  en: {
    label: "Event",
    enlarge: "Enlarge",
    tapToEnlarge: "Tap to enlarge",
    open: "Enlarge the poster",
    close: "Close",
    book: "Book a table",
    bookSeat: "Book your seat",
    seeMenu: "See the menu",
    howTo: "Pinch with two fingers or double-tap to zoom",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    posterFor: "Poster",
    seePoster: "See the poster",
    seeEvent: "Discover the event",
    limited: "Limited seats",
    limitedNote: "Seats for this event are limited: book to be sure you are there.",
    today: "It's today",
    oneDay: "1 day to go",
    days: (n: number) => `${n} days to go`,
    perPerson: "per person",
    when: "When",
    service: "Service",
    price: "Price",
    menu: "The menu",
    ended: "Event over",
    endedNote: "The evenings of this event have passed.",
    allEvents: "Events",
    carousel: "Upcoming events",
    slide: (i: number, n: number) => `Event ${i} of ${n}`,
    prev: "Previous event",
    next: "Next event",
    goTo: (i: number) => `Go to event ${i}`,
    nights: (n: number) => `${n} evenings`,
    home: "Home",
    services: { lunch: "Lunch", dinner: "Dinner", both: "Lunch and dinner" },
  },
} as const;

/** Address of an event page in the language of the visitor. */
export const eventHref = (slug: string, lang: EventLang) => (lang === "en" ? `/en/eventi/${slug}` : `/eventi/${slug}`);

/** Booking link of an event (the booking page reads `evento`). */
export const eventBookHref = (slug: string) => `/prenota?evento=${encodeURIComponent(slug)}`;

/** "250 €" style price, "" when the event has none. */
export const eventPrice = (e: EventSettings) => (e.price > 0 ? `${euro(e.price)} €` : "");

/** True only when a real maximum of seats is set for a service of the event (never a made-up number of seats left). */
export const eventLimited = (e: EventSettings) =>
  eventServices(e).some((s: EventSlot) => (s === "lunch" ? e.max_covers_lunch : e.max_covers_dinner) > 0);

/** Whole days from `from` to `to` ("YYYY-MM-DD"). */
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);

/** "Mancano 3 giorni" for the next evening, "" when none is left. */
export function countdownLabel(e: EventSettings, today: string, lang: EventLang) {
  const next = eventNextDate(e, today);
  if (!next) return "";
  const n = daysBetween(today, next);
  const t = EVENT_TEXT[lang];
  return n <= 0 ? t.today : n === 1 ? t.oneDay : t.days(n);
}

export const dayName = (d: string, lang: EventLang) => capitalize(lang === "en" ? formatDateLongEn(d) : formatDateLong(d));

/** Short line for cards: the next evening, or "N evenings" when there are several left. */
export function datesSummary(e: EventSettings, today: string, lang: EventLang) {
  const left = e.dates.filter((d) => d >= today);
  const list = left.length ? left : e.dates;
  if (list.length === 0) return "";
  if (list.length <= 2) return list.map((d) => dayName(d, lang)).join(" · ");
  return `${dayName(list[0], lang)} · ${EVENT_TEXT[lang].nights(list.length)}`;
}
