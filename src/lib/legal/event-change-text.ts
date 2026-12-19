import { money } from "../deposit";
import { formatDateLong, formatDateLongEn, formatMoment } from "../time";
import type { EventChange } from "../types";

/*
 * What the guest reads when the restaurant moves or cancels the evening, on their booking page.
 * The same words are written to the acceptance log when they choose, so the log proves what they saw.
 * TEXT TO BE APPROVED (MILESTONE_CAPARRA_CONDIZIONI.md, "Proposta di nuova data"). As decided (D3),
 * the choice screen does not mention the double of the caparra: it is in the terms accepted when booking.
 */

type Lang = "it" | "en";
const day = (d: string, lang: Lang) => (lang === "it" ? formatDateLong(d) : formatDateLongEn(d));

export type MoveTexts = {
  title: string;
  body: string;
  /** the reason written by the staff */
  reason: string;
  accept: string;
  refund: string;
  /** under the buttons: until when, what happens without a choice, the choice is final */
  note: string;
  /** link to the terms accepted when booking */
  termsLink: string;
};

/** The proposal of a new date. `depositCents`: null for an event booked without a caparra. */
export function moveTexts(lang: Lang, c: EventChange, title: string, depositCents: number | null, noChoice: "stay" | "refund", termsAcceptedAt: string | null): MoveTexts {
  const to = c.to ?? c.from;
  const deadline = c.deadline ? formatMoment(c.deadline, lang) : "";
  const keep = depositCents !== null;
  const amount = keep ? money(depositCents, lang) : "";
  const accepted = termsAcceptedAt ? formatMoment(termsAcceptedAt, lang) : "";
  if (lang === "en") {
    return {
      title: `The ${title} evening of ${day(c.from.date, "en")} has been rescheduled`,
      body: `We apologise for the change. We are offering you a new date: ${day(to.date, "en")} at ${to.time}, on the same terms.${keep ? ` Your ${amount} deposit remains valid.` : ""}`,
      reason: `Reason: ${c.reason}`,
      accept: "I accept the new date",
      refund: keep ? "I'd rather have my deposit refunded" : "I'd rather cancel my booking",
      note: `You can choose until ${deadline}. If you do not choose, ${noChoice === "stay" ? "your booking remains valid for the new date" : keep ? "your deposit is refunded in full and the booking is cancelled" : "your booking is cancelled"}. Your choice is final, as set out in section 11.3 of the terms you accepted${accepted ? ` on ${accepted}` : ""} (where you also find your rights if the change is the Restaurant's choice).`,
      termsLink: "Read the terms",
    };
  }
  return {
    title: `La serata ${title} del ${day(c.from.date, "it")} è stata spostata`,
    body: `Ci scusiamo per il cambiamento. Ti proponiamo la nuova data: ${day(to.date, "it")}, ore ${to.time}, alle stesse condizioni.${keep ? ` La tua caparra di ${amount} resta valida.` : ""}`,
    reason: `Motivo: ${c.reason}`,
    accept: "Accetto la nuova data",
    refund: keep ? "Preferisco il rimborso della caparra" : "Preferisco annullare la prenotazione",
    note: `Puoi scegliere fino a ${deadline}. Se non scegli, ${noChoice === "stay" ? "la prenotazione resta valida per la nuova data" : keep ? "la caparra ti viene rimborsata per intero e la prenotazione è annullata" : "la prenotazione è annullata"}. La tua scelta è definitiva, come previsto al punto 11.3 delle condizioni che hai accettato${accepted ? ` il ${accepted}` : ""} (dove trovi anche i tuoi diritti nel caso di scelta del Ristorante).`,
    termsLink: "Leggi le condizioni",
  };
}

/** After the guest chose, or after the deadline. `refundUntil`: the new last day to cancel with a refund. */
export function moveOutcome(lang: Lang, c: EventChange, depositCents: number | null, refundUntil: string | null) {
  const to = c.to ?? c.from;
  const keep = depositCents !== null;
  const amount = keep ? money(depositCents, lang) : "";
  if (c.choice === "refund" || (c.choice === "default" && !c.to)) {
    return lang === "it"
      ? keep
        ? `Prenotazione annullata. La caparra di ${amount} ti viene rimborsata sulla carta usata per pagare: l'accredito richiede di solito 5–10 giorni lavorativi.`
        : "Prenotazione annullata."
      : keep
        ? `Booking cancelled. Your ${amount} deposit is being refunded to the card you paid with: it usually takes 5–10 business days.`
        : "Booking cancelled.";
  }
  const refund = refundUntil ? (lang === "it" ? ` Puoi disdire con rimborso fino a ${day(refundUntil, "it")}, ore 23:59.` : ` You can cancel with a refund until ${day(refundUntil, "en")}, 11:59 pm.`) : "";
  return lang === "it" ? `Perfetto: ti aspettiamo ${day(to.date, "it")} alle ${to.time}.${keep ? refund : ""}` : `Great: we look forward to seeing you on ${day(to.date, "en")} at ${to.time}.${keep ? refund : ""}`;
}

/** The evening was cancelled by the restaurant without a new date. */
export function cancelledText(lang: Lang, c: EventChange, title: string, depositCents: number | null) {
  const keep = depositCents !== null;
  const amount = keep ? money(depositCents, lang) : "";
  return lang === "it"
    ? `La serata ${title} del ${day(c.from.date, "it")} è stata annullata dal ristorante. Motivo: ${c.reason}.${keep ? ` La tua caparra di ${amount} ti viene rimborsata per intero sulla carta usata per pagare (5–10 giorni lavorativi).` : ""} Ci scusiamo per il disagio.`
    : `The ${title} evening of ${day(c.from.date, "en")} has been cancelled by the restaurant. Reason: ${c.reason}.${keep ? ` Your ${amount} deposit is being refunded in full to the card you paid with (5–10 business days).` : ""} We apologise for the inconvenience.`;
}

/** What happens without a choice by the deadline, as set in Gestione for that reason (booking terms 11.4). */
export const noChoiceFor = (s: { eventChange: { forceMajeure: "stay" | "refund"; restaurant: "stay" | "refund" } }, kind: EventChange["kind"]) =>
  kind === "force_majeure" ? s.eventChange.forceMajeure : s.eventChange.restaurant;
