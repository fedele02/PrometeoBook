/**
 * WhatsApp messages to guests: the values that fill the approved templates
 * (src/lib/whatsapp/templates.ts) and the very same text when the staff sends it by hand.
 * Texts TO BE APPROVED by the restaurant (see README, "Da completare con il cliente").
 */
import { offerValidity } from "./birthday";
import { money } from "./deposit";
import { eventById } from "./event-booking";
import { noChoiceFor } from "./legal/event-change-text";
import { SITE_URL } from "./site";
import { capitalize, formatDateLong, formatDateLongEn, formatMoment } from "./time";
import type { BirthdayTerms, Booking, Settings, WhatsappKind, WhatsappStatus } from "./types";
import { BIRTHDAY_TEMPLATE, BODY_MAX, filledBody, renderMessage, TEMPLATES } from "./whatsapp/templates";

/** How a request is declined: the approved message (no reason given to the guest) or a text written by the staff, sent by hand. */
export type DeclineMessage = "standard" | "custom";

export const DECLINE_MESSAGES: { id: DeclineMessage; label: string }[] = [
  { id: "standard", label: "Messaggio standard" },
  { id: "custom", label: "Scrivo io il messaggio" },
];

/** The guest's page as sent in the messages: the short link /p/K7M2QX9T (the long one only before the 2026-10-18 migration). */
export const manageUrl = (b: Pick<Booking, "manage_token" | "short_code">) =>
  b.short_code ? `${SITE_URL}/p/${b.short_code}` : `${SITE_URL}/prenotazione/${b.manage_token}`;

const address = (s: Settings) => [s.address, s.city].filter(Boolean).join(", ");

type MessageBooking = Pick<Booking, "name" | "people" | "date" | "time" | "manage_token" | "short_code"> &
  Partial<Pick<Booking, "event_id" | "payment" | "event_change">>;

/**
 * Values for the template variables {{1}}, {{2}}… in order: the Italian ones first, then the
 * English ones (name, day, time, guests and, in the confirmation, the address, once per language).
 */
export function templateValues(kind: WhatsappKind, b: MessageBooking, s: Settings): string[] {
  const name = b.name.trim();
  if (kind === "declined") return [name, name];
  if (kind === "eventConfirmed" || kind === "eventMoved" || kind === "eventCancelled") return eventValues(kind, b, s, name);
  const details = (day: string) => [name, day, b.time, String(b.people), ...(kind === "confirmed" ? [address(s)] : [])];
  return [...details(capitalize(formatDateLong(b.date))), ...details(formatDateLongEn(b.date))];
}

/** The event messages: title, caparra and, after a change by the restaurant, its reason and dates. */
function eventValues(kind: "eventConfirmed" | "eventMoved" | "eventCancelled", b: MessageBooking, s: Settings, name: string): string[] {
  const title = eventById(s.events, b.event_id)?.title || "Evento";
  const deposit = (lang: "it" | "en") => (b.payment ? money(b.payment.deposit_cents, lang) : "—");
  const day = (d: string, lang: "it" | "en") => (lang === "it" ? formatDateLong(d) : formatDateLongEn(d));
  const c = b.event_change;
  const per = (lang: "it" | "en") => {
    if (kind === "eventConfirmed")
      return [name, title, lang === "it" ? capitalize(day(b.date, lang)) : day(b.date, lang), b.time, String(b.people), deposit(lang), address(s), b.payment ? day(b.payment.refund_until, lang) : "—"];
    const from = c?.from.date ?? b.date;
    const paid = b.payment?.status === "paid" || b.payment?.status === "refunded";
    if (kind === "eventMoved") {
      const option = paid
        ? lang === "it" ? `il rimborso della caparra di ${deposit("it")}` : `a refund of your ${deposit("en")} deposit`
        : lang === "it" ? "l'annullamento della prenotazione" : "your booking cancelled";
      const stay = !c || noChoiceFor(s, c.kind) === "stay";
      const none = stay
        ? lang === "it" ? "la prenotazione resta valida per la nuova data" : "your booking remains valid for the new date"
        : lang === "it" ? (paid ? "la caparra Le viene rimborsata per intero e la prenotazione è annullata" : "la prenotazione è annullata") : paid ? "your deposit is refunded in full and the booking is cancelled" : "your booking is cancelled";
      return [name, title, day(from, lang), day(c?.to?.date ?? b.date, lang), c?.to?.time ?? b.time, c?.reason || "—", option, c?.deadline ? formatMoment(c.deadline, lang) : "—", none];
    }
    const refund = paid
      ? lang === "it"
        ? `La caparra di ${deposit("it")} Le viene rimborsata per intero sulla carta usata per pagare, senza che debba fare nulla: l'accredito richiede di solito 5–10 giorni lavorativi.`
        : `Your ${deposit("en")} deposit is being refunded in full to the card you paid with, with nothing for you to do: it usually takes 5–10 business days.`
      : lang === "it" ? "La Sua prenotazione è annullata." : "Your booking has been cancelled.";
    return [name, title, day(from, lang), c?.reason || "—", refund];
  };
  return [...per("it"), ...per("en")];
}

/** The message exactly as the guest receives it: used for the preview and for sending it by hand. */
export function whatsappText(kind: WhatsappKind, b: MessageBooking, s: Settings) {
  return renderMessage(TEMPLATES[kind], templateValues(kind, b, s), SITE_URL, manageUrl(b));
}

/** {{2}} of the birthday template: the offer in both languages (only one if the other is empty). */
export const birthdayOffer = (t: Pick<BirthdayTerms, "offerIt" | "offerEn">) => [t.offerIt.trim(), t.offerEn.trim()].filter(Boolean).join(" / ");

/** {{4}} of the birthday template: the number guests call to book (Locale e orari). */
export const birthdayPhone = (s: Pick<Settings, "phone" | "phone2">) => (s.phone || s.phone2).trim();

/**
 * Values of the birthday template: name, offer, days it is valid for (Italian), restaurant's
 * phone, days (English). `birthday`: the date the link is for; `terms`: what it promises.
 */
export const birthdayValues = (name: string, birthday: string, terms: BirthdayTerms, s: Settings) => [
  name.trim(),
  birthdayOffer(terms),
  offerValidity(terms.dates, birthday, "lei"),
  birthdayPhone(s),
  offerValidity(terms.dates, birthday, "en"),
];

/** The guest's own birthday link, the button of the wishes: /auguri/K7M2QX9T */
export const birthdayLink = (code: string) => `${SITE_URL}/auguri/${code}`;

/** The birthday wishes as the guest reads them, for the preview and for sending them by hand. */
export const birthdayText = (name: string, birthday: string, terms: BirthdayTerms, s: Settings, code: string) =>
  renderMessage(BIRTHDAY_TEMPLATE, birthdayValues(name, birthday, terms, s), SITE_URL, birthdayLink(code));

/** Meta refuses the wishes if the filled message is too long (a long offer or name): checked before sending and in the preview. */
export const birthdayTooLong = (values: string[]) => filledBody(BIRTHDAY_TEMPLATE, values).length > BODY_MAX;

/** Start of a free-text message ("Scrivo io il messaggio"): only sent by hand. */
export const customStart = (b: Pick<Booking, "name">) => `Gentile ${b.name.trim()},\n\n`;

export const WA_KIND_LABEL: Record<WhatsappKind, string> = {
  requested: "Richiesta ricevuta",
  confirmed: "Conferma",
  declined: "Rifiuto",
  cancelled: "Annullamento",
  eventConfirmed: "Conferma evento",
  eventMoved: "Serata spostata",
  eventCancelled: "Serata annullata",
};

export const WA_STATUS_LABEL: Record<WhatsappStatus, string> = {
  accepted: "in invio",
  sent: "inviato",
  delivered: "consegnato",
  read: "letto",
  failed: "non inviato",
};
