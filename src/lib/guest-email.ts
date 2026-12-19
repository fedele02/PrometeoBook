import "server-only";
import { money } from "./deposit";
import { eventById } from "./event-booking";
import { logError } from "./errors";
import { bookingTerms, TERMS_PATH } from "./legal/booking-terms";
import { cancelledText, moveTexts, noChoiceFor } from "./legal/event-change-text";
import { manageUrl } from "./messages";
import { SITE_URL } from "./site";
import { capitalize, formatDateLong, formatDateLongEn, formatMoment } from "./time";
import type { Booking, Settings } from "./types";

/*
 * E-mails to guests of the events with a caparra (they always give their e-mail): the confirmation
 * with the terms they accepted (the "durable medium" of art. 51 c. 7 Codice del Consumo), and the
 * evening moved or cancelled by the restaurant. Italian first, English below. Sent with Resend only
 * when RESEND_API_KEY and BOOKING_FROM_EMAIL (a verified sender of the restaurant's domain) are set.
 * Never throws. TEXTS TO BE APPROVED.
 */

export type GuestEmailKind = "eventConfirmed" | "eventMoved" | "eventCancelled";

export const isGuestEmailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.BOOKING_FROM_EMAIL);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const p = (s: string) => `<p style="margin:0 0 12px">${esc(s)}</p>`;
const button = (href: string, text: string) =>
  `<p style="margin:16px 0"><a href="${esc(href)}" style="display:inline-block;background:#0b0b0b;color:#e7d3a1;padding:12px 20px;text-decoration:none;font-weight:600">${esc(text)}</a></p>`;

function content(kind: GuestEmailKind, b: Booking, s: Settings) {
  const title = eventById(s.events, b.event_id)?.title || "Evento";
  const dep = b.payment?.deposit_cents ?? null;
  const link = manageUrl(b);
  const terms = { it: `${SITE_URL}${TERMS_PATH.it}`, en: `${SITE_URL}${TERMS_PATH.en}` };
  const c = b.event_change;
  if (kind === "eventConfirmed") {
    const accepted = b.payment?.terms_at;
    return {
      subject: `Prenotazione confermata · ${title} · Booking confirmed`,
      it: [
        `Gentile ${b.name},`,
        `la Sua prenotazione per ${title} è confermata: ${capitalize(formatDateLong(b.date))}, ore ${b.time}, ${b.people} ${b.people === 1 ? "persona" : "persone"}.`,
        ...(dep !== null ? [`Caparra versata: ${money(dep)}. Non è un costo in più: viene detratta dal conto a fine pasto.`] : []),
        ...(b.payment ? [`Può disdire con il rimborso della caparra fino alle 23:59 di ${formatDateLong(b.payment.refund_until)}; dopo, la caparra resta al ristorante.`] : []),
        `Ha accettato le Condizioni di prenotazione (versione ${b.payment?.terms_version ?? "1"})${accepted ? ` il ${formatMoment(accepted)}` : ""}: le trova qui ${terms.it} e nella pagina della Sua prenotazione.`,
      ],
      en: [
        `Dear ${b.name},`,
        `Your booking for ${title} is confirmed: ${formatDateLongEn(b.date)}, ${b.time}, ${b.people} ${b.people === 1 ? "guest" : "guests"}.`,
        ...(dep !== null ? [`Deposit paid: ${money(dep, "en")}. It is not an extra charge: it is deducted from your bill at the end of the meal.`] : []),
        ...(b.payment ? [`You can cancel with a refund of the deposit until 11:59 pm on ${formatDateLongEn(b.payment.refund_until)}; after that, the deposit is kept by the restaurant.`] : []),
        `You accepted the Booking terms (version ${b.payment?.terms_version ?? "1"})${accepted ? ` on ${formatMoment(accepted, "en")}` : ""}: you can read them at ${terms.en} and on your booking page.`,
      ],
      button: { href: link, text: "Gestisci la prenotazione · Manage your booking" },
    };
  }
  if (kind === "eventMoved" && c) {
    const it = moveTexts("it", c, title, dep, noChoiceFor(s, c.kind), b.payment?.terms_at ?? null);
    const en = moveTexts("en", c, title, dep, noChoiceFor(s, c.kind), b.payment?.terms_at ?? null);
    return {
      subject: `Serata spostata · ${title} · Evening rescheduled`,
      it: [`Gentile ${b.name},`, it.title + ".", it.reason, it.body, "Dal pulsante qui sotto può scegliere se tenere la prenotazione per la nuova data o avere il rimborso."],
      en: [`Dear ${b.name},`, en.title + ".", en.reason, en.body, "Using the button below you can choose to keep your booking for the new date or get a refund."],
      button: { href: link, text: "Scegli · Choose" },
    };
  }
  if (kind === "eventCancelled" && c) {
    return {
      subject: `Serata annullata · ${title} · Evening cancelled`,
      it: [`Gentile ${b.name},`, cancelledText("it", c, title, dep)],
      en: [`Dear ${b.name},`, cancelledText("en", c, title, dep)],
      button: { href: link, text: "Dettagli · Details" },
    };
  }
  return null;
}

/** Sends the e-mail; returns whether it went out (false when not configured, no e-mail or an error). */
export async function sendGuestEmail(kind: GuestEmailKind, b: Booking, s: Settings): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.BOOKING_FROM_EMAIL;
  if (!key || !from || !b.email) return false;
  const m = content(kind, b, s);
  if (!m) return false;
  // the confirmation carries the whole terms accepted (art. 51 c. 7 Cod. Consumo: a link is not a durable medium)
  const fullTerms =
    kind === "eventConfirmed"
      ? (["it", "en"] as const)
          .map((lang) => {
            const t = bookingTerms(lang, s);
            return `<div lang="${lang}" style="margin-top:24px;font-size:13px;color:#333"><p style="margin:0 0 8px;font-weight:600">${esc(t.title)} · v${esc(t.version)} · ${esc(t.since)}</p>${t.sections
              .map((sec) => `<p style="margin:0 0 6px"><b>${esc(sec.n)}. ${esc(sec.title)}</b><br>${sec.paras.map(esc).join("<br>")}</p>`)
              .join("")}</div>`;
          })
          .join('<hr style="border:0;border-top:1px solid #eee;margin:16px 0">')
      : "";
  const html = `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5;color:#111;max-width:560px">
    ${m.it.map(p).join("")}${button(m.button.href, m.button.text)}
    <hr style="border:0;border-top:1px solid #ddd;margin:24px 0">
    <div lang="en">${m.en.map(p).join("")}</div>${fullTerms}
    <p style="margin:24px 0 0;color:#666;font-size:14px">${esc(s.name)} ${esc(s.subtitle)} · ${esc([s.address, s.city].filter(Boolean).join(", "))}</p>
  </div>`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [b.email], subject: m.subject, html, ...(s.email ? { reply_to: s.email } : {}) }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return true;
  } catch (e) {
    await logError("Email al cliente non inviata", e, { booking: b.id, kind });
    return false;
  }
}
