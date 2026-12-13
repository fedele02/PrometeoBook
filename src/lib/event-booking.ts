import { eventServices, eventsOnDate, slotOf, type EventSlot } from "./event";
import { addDays, dayState, romeNow } from "./time";
import type { EventSettings, Settings } from "./types";

/** The event a booking link points to (`/prenota?evento=<slug>`): switched on, whatever its dates. */
export const eventBySlug = (events: EventSettings[], slug: string | null | undefined) =>
  slug ? (events.find((e) => e.enabled && e.slug === slug) ?? null) : null;

/** The event a booking belongs to, by id (also when it has been switched off since). */
export const eventById = (events: EventSettings[], id: string | null | undefined) => (id ? (events.find((e) => e.id === id) ?? null) : null);

/** Evenings of an event a guest can still book: today or later, inside the booking window, restaurant open. */
export function bookableEventDates(s: Settings, e: EventSettings, today = romeNow().date): string[] {
  const last = addDays(today, s.booking.daysAhead);
  return e.dates.filter((d) => d >= today && d <= last && !dayState(s, d).closed);
}

/** Seats of the event in one service, 0 = no limit. */
export const eventMaxCovers = (e: Pick<EventSettings, "max_covers_lunch" | "max_covers_dinner">, service: EventSlot) =>
  service === "lunch" ? e.max_covers_lunch : e.max_covers_dinner;

/** The "only event" events that block normal tables on a day and service. */
export const onlyEventsOn = (events: EventSettings[], date: string, service: EventSlot) =>
  eventsOnDate(events, date).filter((e) => e.only_event && eventServices(e).includes(service));

/** The "only event" events of a day, in any service (for the calendar). */
export const onlyEventsOnDay = (events: EventSettings[], date: string) => eventsOnDate(events, date).filter((e) => e.only_event);

/** Same rule as the "only event" check, from a time of day. */
export const onlyEventsAt = (events: EventSettings[], date: string, time: string) => onlyEventsOn(events, date, slotOf(time));

/** Message when a normal table is refused on an "only event" evening. */
export const onlyEventMessage = (e: Pick<EventSettings, "title">) =>
  `Per questa sera è disponibile solo il menù «${e.title || "evento"}». Scegli il menù per prenotare.`;

/** Short name for a calendar cell or a chip: the title, trimmed. */
export const shortEventName = (e: Pick<EventSettings, "title">, max = 9) => {
  const t = (e.title || "Evento").replace(/^men[uù]\s+(di\s+|del\s+|dell['’]\s*)?/i, "").trim() || e.title || "Evento";
  const word = t.split(/\s+/)[0];
  return word.length > max ? `${word.slice(0, max - 1)}…` : word;
};

/** Can this event take a booking at that date and time (service of the event, open evening)? Returns an error or null. */
export function checkEventBooking(s: Settings, e: EventSettings | null, date: string, time: string, today = romeNow().date): string | null {
  if (!e || !e.enabled) return "Questo evento non è più disponibile.";
  if (!e.dates.includes(date)) return "L'evento non si svolge in questa data.";
  if (!eventServices(e).includes(slotOf(time))) return "L'evento non comprende questo servizio.";
  if (!bookableEventDates(s, e, today).includes(date)) return "Questa serata non è più prenotabile.";
  return null;
}
