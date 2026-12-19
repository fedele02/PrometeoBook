import { dayState, formatDateLong, formatDateLongEn, serviceLabel, weekdayOf } from "./time";
import type { EventService, EventSettings, Settings } from "./types";

export type EventSlot = "lunch" | "dinner";
export type EventStateName = "off" | "empty" | "past" | "next" | "live";

/** A new empty event, switched off, with no evenings. */
export const blankEvent = (id: string, slug: string): EventSettings => ({
  id,
  slug,
  enabled: false,
  title: "",
  details: "",
  image_url: "",
  menu_it: "",
  menu_en: "",
  from: "",
  to: "",
  dates: [],
  service: "dinner",
  price: 0,
  deposit_percent: 30,
  refund_days: 2,
  max_covers_lunch: 0,
  max_covers_dinner: 0,
  only_event: false,
  popup: false,
  bar: false,
});

/** "Menù di Natale!" → "menu-di-natale": the page address proposed from the title. */
export const eventSlug = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

/** A slug not used by the other events: "natale", "natale-2", "natale-3"… */
export function uniqueSlug(base: string, taken: string[]) {
  const root = base || "evento";
  let slug = root;
  for (let n = 2; taken.includes(slug); n++) slug = `${root}-${n}`;
  return slug;
}

/**
 * The events of saved settings, whatever their age: the list `events`, or the old single `event`
 * as its first item, or the seed. Fields added later get their defaults, so nothing is missing.
 */
export function normalizeEvents(raw: { events?: unknown; event?: unknown }, seed: EventSettings[]): EventSettings[] {
  const list: Partial<EventSettings>[] = Array.isArray(raw.events) ? raw.events : raw.event && typeof raw.event === "object" ? [raw.event] : seed;
  return list.map((e, i) => {
    const slug = e.slug || eventSlug(e.title ?? "") || `evento-${i + 1}`;
    // an event saved before the caparra existed keeps working as it did: no caparra until the restaurant sets one
    return { ...blankEvent(e.id || `evento-${i + 1}`, slug), deposit_percent: 0, ...e, dates: [...(e.dates ?? [])].sort() };
  });
}

/** Saved settings in the current shape: `events` filled in and the old `event` dropped. */
export function withEvents<T extends object>(s: T, seed: EventSettings[]): Omit<T, "event" | "events"> & { events: EventSettings[] } {
  const rest: Partial<T & { event: unknown }> = { ...s };
  delete rest.event;
  return { ...(rest as Omit<T, "event" | "events">), events: normalizeEvents(s, seed) };
}

/**
 * The poster is shown from `from` to `to`, both days included, in Rome time.
 * Pages are cached, so this is checked in the visitor's browser with the Rome date.
 */
export const isEventLive = (e: EventSettings, today: string) =>
  e.enabled && e.image_url !== "" && e.from !== "" && e.to !== "" && e.from <= today && today <= e.to;

/** The last day that still matters: the end of the publication or the last evening, whichever is later. */
const lastDay = (e: EventSettings) => [e.to, ...e.dates].filter(Boolean).sort().pop() ?? "";

/** State for the staff page, from today's date. */
export function eventState(e: EventSettings, today: string): EventStateName {
  if (!e.enabled) return "off";
  if (!e.image_url || !e.from || !e.to || e.dates.length === 0) return "empty";
  if (lastDay(e) < today) return "past";
  return e.from <= today && today <= e.to ? "live" : "next";
}

/** The first evening of the event today or later, "" if none is left. */
export const eventNextDate = (e: EventSettings, today: string) => e.dates.find((d) => d >= today) ?? "";

/** Events visible today, the one with the nearest evening first (the ones without a future evening go last). */
export function liveEvents(events: EventSettings[], today: string): EventSettings[] {
  const key = (e: EventSettings) => eventNextDate(e, today) || "9999-99-99";
  return events.filter((e) => isEventLive(e, today)).sort((a, b) => key(a).localeCompare(key(b)));
}

/** The event to show first: the visible one with the nearest evening, or null. */
export const nextEvent = (events: EventSettings[], today: string): EventSettings | null => liveEvents(events, today)[0] ?? null;

/**
 * The one poster the site shows for now (until the new home): the live event with the nearest evening,
 * or the next to start. Pages are cached, so the browser still checks `isEventLive` with its own date.
 */
export function posterEvent(events: EventSettings[], today: string): EventSettings | null {
  const key = (e: EventSettings) => `${eventNextDate(e, today) || "9999-99-99"}|${e.from}`;
  const list = events.filter((e) => e.enabled && e.image_url !== "" && e.to >= today).sort((a, b) => key(a).localeCompare(key(b)));
  return list.find((e) => isEventLive(e, today)) ?? list[0] ?? null;
}

/** The services an event covers. */
export const eventServices = (e: Pick<EventSettings, "service">): EventSlot[] => (e.service === "both" ? ["lunch", "dinner"] : [e.service]);

/** Events that take place on a date (switched on, date among their evenings). */
export const eventsOnDate = (events: EventSettings[], date: string) => events.filter((e) => e.enabled && e.dates.includes(date));

/** The active event that covers a day and a service, or null. */
export const eventForSlot = (events: EventSettings[], date: string, service: EventSlot): EventSettings | null =>
  eventsOnDate(events, date).find((e) => eventServices(e).includes(service)) ?? null;

/** True when an event with "Solo menu evento" covers that day and service: normal bookings are not accepted. */
export const isOnlyEventSlot = (events: EventSettings[], date: string, service: EventSlot) =>
  eventsOnDate(events, date).some((e) => e.only_event && eventServices(e).includes(service));

/** The service of a time of day: same rule as `serviceLabel` (lunch before 17:00). */
export const slotOf = (time: string): EventSlot => (serviceLabel(time) === "Pranzo" ? "lunch" : "dinner");

export const SERVICE_NAME: Record<EventService, string> = { lunch: "Pranzo", dinner: "Cena", both: "Pranzo e cena" };

/** Warnings for the event form: closed on an evening of the event, or two events on the same day and service. */
export function eventWarnings(settings: Settings, e: EventSettings): string[] {
  const out: string[] = [];
  const services = eventServices(e);
  const name = (d: string) => formatDateLong(d);
  for (const d of e.dates) {
    const state = dayState(settings, d);
    if (state.closed) {
      out.push(`${name(d)}: il locale è chiuso (${state.reason.toLowerCase()})`);
      continue;
    }
    const open = settings.hours[weekdayOf(d)].services.map((x) => slotOf(x.open));
    for (const svc of services) if (!open.includes(svc)) out.push(`${name(d)}: il locale è chiuso a ${svc === "lunch" ? "pranzo" : "cena"}, ma l'evento è su quel servizio`);
  }
  if (e.enabled) {
    for (const o of settings.events) {
      if (o.id === e.id || !o.enabled) continue;
      const shared = o.dates.filter((d) => e.dates.includes(d) && eventServices(o).some((s) => services.includes(s)));
      if (shared.length) out.push(`Anche «${o.title || "evento senza titolo"}» è attivo lo stesso servizio il ${shared.map(name).join(", ")}`);
    }
  }
  return out;
}

/** "dal 12 novembre al 20 novembre" · "from 12 November to 20 November" */
export function eventPeriodLabel(e: Pick<EventSettings, "from" | "to">, lang: "it" | "en" = "it") {
  const strip = (x: string) => (lang === "en" ? formatDateLongEn(x).replace(/^\S+ /, "") : formatDateLong(x).replace(/^\S+ /, ""));
  if (lang === "en") return e.from === e.to ? `only on ${strip(e.from)}` : `from ${strip(e.from)} to ${strip(e.to)}`;
  return e.from === e.to ? `solo il ${strip(e.from)}` : `dal ${strip(e.from)} al ${strip(e.to)}`;
}

/** Short text to say what the poster is, for screen readers. */
export const eventAlt = (e: EventSettings, lang: "it" | "en" = "it") =>
  `${lang === "en" ? "Poster" : "Locandina"}${e.title ? `: ${e.title}` : ""}${e.details ? `. ${e.details}` : ""}`;
