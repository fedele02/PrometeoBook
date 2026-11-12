import { formatDateLong, formatDateLongEn } from "./time";
import type { EventSettings } from "./types";

/**
 * The event poster is shown from `from` to `to`, both days included, in Rome time.
 * Pages are cached, so this is checked in the visitor's browser with the Rome date.
 */
export const isEventLive = (e: EventSettings, today: string) =>
  e.enabled && e.image_url !== "" && e.from !== "" && e.to !== "" && e.from <= today && today <= e.to;

/** State for the staff page, from today's date. */
export function eventState(e: EventSettings, today: string): "off" | "empty" | "past" | "next" | "live" {
  if (!e.enabled) return "off";
  if (!e.image_url || !e.from || !e.to) return "empty";
  if (e.to < today) return "past";
  return e.from > today ? "next" : "live";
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
