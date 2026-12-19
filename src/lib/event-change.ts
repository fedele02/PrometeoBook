import "server-only";
import { isActive } from "./customers";
import { repo } from "./data";
import { refundUntil } from "./deposit";
import { eventById } from "./event-booking";
import { announce } from "./events";
import { logError } from "./errors";
import { sendGuestEmail, type GuestEmailKind } from "./guest-email";
import { logConsent } from "./legal/consents";
import { moveTexts, noChoiceFor } from "./legal/event-change-text";
import { whatsappText, WA_KIND_LABEL } from "./messages";
import { cancelWithDeposit, expireUnpaid } from "./payments";
import { addDays, isValidDate, romeInstant, romeNow } from "./time";
import type { Booking, EventChange, EventChangeKind, Settings } from "./types";
import { sendBookingWhatsapp } from "./whatsapp";

/*
 * The restaurant moves or cancels an evening of an event (booking terms, section 11):
 * - moved: every booking goes to the new date at once (seats held there) and the guest chooses on
 *   their page, until the deadline, between keeping it and a full refund; without an answer the
 *   restaurant's setting for that reason applies (Settings.eventChange);
 * - cancelled: every booking is cancelled and its caparra refunded in full.
 * Each guest gets the message (WhatsApp, e-mail) and every step is in the acceptance log.
 */

export type EveningResult =
  | { ok: true; changed: number; refunded_cents: number; failed: { name: string; error: string }[]; notify: Booking[] }
  | { ok: false; error: string };

/** The booking terms (11.1) allow a new date within 30 days of the original one. */
export const MOVE_MAX_DAYS = 30;
/** The reason fills a WhatsApp template parameter: short and plain. */
export const REASON_MAX = 100;

const now = () => new Date().toISOString();

/** Tells the guest (WhatsApp and e-mail) and writes what was sent in the acceptance log. Never throws. */
export async function notifyEventChange(kind: GuestEmailKind, b: Booking, s: Settings): Promise<{ whatsapp: boolean; email: boolean }> {
  const [wa, email] = await Promise.all([
    sendBookingWhatsapp(kind, b, s).catch(() => ({ sent: false as const, error: "errore" })),
    sendGuestEmail(kind, b, s),
  ]);
  await logConsent(
    b.id,
    "message",
    `${WA_KIND_LABEL[kind]} · WhatsApp ${wa.sent ? "inviato" : "non inviato"} · email ${email ? "inviata" : "non inviata"}\n\n${whatsappText(kind, b, s)}`,
    { fromClient: false, amountCents: b.payment?.deposit_cents ?? null },
  );
  return { whatsapp: wa.sent, email };
}

function checkReason(kind: string, reason: string): string | null {
  if (kind !== "force_majeure" && kind !== "restaurant") return "Scegli il motivo dell'annullamento";
  if (!reason.trim()) return "Scrivi il motivo per i clienti";
  if (reason.trim().length > REASON_MAX) return `Il motivo per i clienti è al massimo di ${REASON_MAX} caratteri`;
  return null;
}

/** Bookings of an event on one evening that the change concerns: real ones, and those still paying. */
async function eveningBookings(eventId: string, date: string) {
  return (await repo().listBookings(date, date)).filter((b) => b.event_id === eventId && (isActive(b) || b.status === "awaiting_payment"));
}

/** The event's evenings after the change: the old date out, the new one in (sorted). */
async function updateEventDates(eventId: string, from: string, to: string | null) {
  const r = repo();
  const s = await r.getSettings();
  const events = s.events.map((e) =>
    e.id !== eventId ? e : { ...e, dates: [...new Set([...e.dates.filter((d) => d !== from), ...(to ? [to] : [])])].sort() },
  );
  await r.saveSettings({ ...s, events });
}

/**
 * Moves an evening of an event to a new date (and optionally a new time for everyone). The guests
 * choose on their page until `deadlineHours` before the new evening.
 */
export async function moveEvening(eventId: string, from: string, to: { date: string; time?: string }, kind: EventChangeKind, reason: string): Promise<EveningResult> {
  const bad = checkReason(kind, reason);
  if (bad) return { ok: false, error: bad };
  if (!isValidDate(from) || !isValidDate(to.date)) return { ok: false, error: "Data non valida" };
  if (to.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(to.time)) return { ok: false, error: "Orario non valido" };
  if (to.date === from && !to.time) return { ok: false, error: "Scegli una data diversa da quella attuale" };
  if (to.date > addDays(from, MOVE_MAX_DAYS)) return { ok: false, error: `Le condizioni ammettono una nuova data entro ${MOVE_MAX_DAYS} giorni da quella originale` };
  if (to.date < romeNow().date) return { ok: false, error: "La nuova data è già passata" };

  const r = repo();
  const s = await r.getSettings();
  const event = eventById(s.events, eventId);
  if (!event) return { ok: false, error: "Evento non trovato" };
  const hours = s.eventChange.deadlineHours;

  const list = await eveningBookings(eventId, from);
  // the guests need time to choose: the new evening must start after the deadline, with at least an hour left
  const earliest = Math.min(...list.filter(isActive).map((b) => romeInstant(to.date, to.time ?? b.time).getTime()), Infinity);
  if (earliest !== Infinity && earliest - hours * 3600_000 < Date.now() + 3600_000)
    return { ok: false, error: `La nuova data è troppo vicina: i clienti devono avere almeno ${hours} ore per scegliere (Locale e orari → Spostamento delle serate).` };

  const out = { changed: 0, refunded_cents: 0, failed: [] as { name: string; error: string }[], notify: [] as Booking[] };
  for (const b of list) {
    try {
      // still paying: never confirmed, nothing to move
      if (b.status === "awaiting_payment") {
        await expireUnpaid(b);
        continue;
      }
      const time = to.time ?? b.time;
      const change: EventChange = {
        type: "moved",
        kind,
        reason: reason.trim(),
        at: now(),
        from: b.event_change?.from ?? { date: b.date, time: b.time },
        to: { date: to.date, time },
        deadline: new Date(romeInstant(to.date, time).getTime() - hours * 3600_000).toISOString(),
        choice: "pending",
        chosen_at: null,
      };
      let moved = await r.setEventChange(b.id, change, { date: to.date, time });
      if (!moved) throw new Error("Prenotazione non trovata");
      // the cancellation deadline follows the new date (terms 11.3)
      if (moved.payment?.status === "paid") moved = (await r.setBookingPayment(b.id, { ...moved.payment, refund_until: refundUntil(event, to.date) })) ?? moved;
      out.changed++;
      const sent = await notifyEventChange("eventMoved", moved, s);
      if (!sent.whatsapp) out.notify.push(moved);
    } catch (e) {
      await logError("Spostamento della serata: prenotazione non spostata", e, { booking: b.id, event: eventId, from, to: to.date });
      out.failed.push({ name: b.name, error: e instanceof Error ? e.message : "Errore imprevisto" });
    }
  }
  if (!out.failed.length) await updateEventDates(eventId, from, to.date).catch((e) => logError("Serate dell'evento non aggiornate", e, { event: eventId }));
  return { ok: true, ...out };
}

/** Cancels an evening of an event: every booking cancelled, every caparra refunded in full (terms 11.5). */
export async function cancelEvening(eventId: string, date: string, kind: EventChangeKind, reason: string): Promise<EveningResult> {
  const bad = checkReason(kind, reason);
  if (bad) return { ok: false, error: bad };
  if (!isValidDate(date)) return { ok: false, error: "Serata non valida" };
  const r = repo();
  const s = await r.getSettings();
  if (!eventById(s.events, eventId)) return { ok: false, error: "Evento non trovato" };

  const out = { changed: 0, refunded_cents: 0, failed: [] as { name: string; error: string }[], notify: [] as Booking[] };
  for (const b of await eveningBookings(eventId, date)) {
    try {
      if (b.status === "awaiting_payment") {
        const done = await expireUnpaid(b);
        // paid at this very moment: it is a real booking, cancel and refund it like the others
        if (done?.status !== "confirmed") continue;
      }
      const current = (await r.getBooking(b.id)) ?? b;
      // money first: the booking says "cancelled by the restaurant" only once the refund went through
      const res = await cancelWithDeposit(current, "staff", true);
      if (!res.ok) {
        out.failed.push({ name: b.name, error: res.error });
        continue;
      }
      const change: EventChange = { type: "cancelled", kind, reason: reason.trim(), at: now(), from: current.event_change?.from ?? { date: current.date, time: current.time }, to: null, deadline: null, choice: null, chosen_at: null };
      const done = (await r.setEventChange(b.id, change)) ?? { ...res.booking, event_change: change };
      if (done.payment?.status === "refunded" && current.payment?.status === "paid") out.refunded_cents += done.payment.deposit_cents;
      out.changed++;
      announce({ type: "cancelledByStaff", booking: done });
      const sent = await notifyEventChange("eventCancelled", done, s);
      if (!sent.whatsapp) out.notify.push(done);
    } catch (e) {
      await logError("Annullamento della serata: prenotazione non annullata", e, { booking: b.id, event: eventId, date });
      out.failed.push({ name: b.name, error: e instanceof Error ? e.message : "Errore imprevisto" });
    }
  }
  if (!out.failed.length) await updateEventDates(eventId, date, null).catch((e) => logError("Serate dell'evento non aggiornate", e, { event: eventId }));
  return { ok: true, ...out };
}

export type ChoiceResult = { ok: true; booking: Booking } | { ok: false; error: string };

/** The guest's choice on a moved evening: keep the new date, or a full refund (and cancel). */
export async function chooseEventChange(token: string, choice: "accept" | "refund"): Promise<ChoiceResult> {
  const r = repo();
  const [s, b] = await Promise.all([r.getSettings(), r.getBookingByToken(token)]);
  if (!b) return { ok: false, error: "Prenotazione non trovata." };
  const c = b.event_change;
  if (!c || c.type !== "moved" || c.choice !== "pending" || !isActive(b)) return { ok: false, error: "Su questa prenotazione non c'è nessuna scelta da fare." };
  if (c.deadline && Date.now() > Date.parse(c.deadline)) return { ok: false, error: "Il tempo per scegliere è scaduto." };

  const title = eventById(s.events, b.event_id)?.title || "Evento";
  const dep = b.payment?.status === "paid" ? b.payment.deposit_cents : null;
  const it = moveTexts("it", c, title, dep, noChoiceFor(s, c.kind), b.payment?.terms_at ?? null);
  const en = moveTexts("en", c, title, dep, noChoiceFor(s, c.kind), b.payment?.terms_at ?? null);
  const shown = (pick: "accept" | "refund") => `${it[pick]} · ${en[pick]}\n\n${it.title}. ${it.reason}. ${it.body}\n${it.note}\n\n${en.title}. ${en.reason}. ${en.body}\n${en.note}`;

  const expect = { at: c.at, choice: "pending" as const };
  const changed = "La serata è cambiata nel frattempo: ricarica la pagina.";
  if (choice === "accept") {
    const done = await r.setEventChange(b.id, { ...c, choice: "accepted", chosen_at: now() }, undefined, expect);
    if (!done) return { ok: false, error: changed };
    await logConsent(b.id, "move_accepted", shown("accept"), { amountCents: dep });
    return { ok: true, booking: done };
  }
  // the choice is taken in the database first: the deadline sweep or the staff can't act on it at the same time
  const claimed = await r.setEventChange(b.id, { ...c, choice: "refund", chosen_at: now() }, undefined, expect);
  if (!claimed) return { ok: false, error: changed };
  const res = await cancelWithDeposit(claimed, "staff", true);
  if (!res.ok) {
    // the refund didn't go through: the guest can choose again
    await r.setEventChange(b.id, c, undefined, { at: c.at, choice: "refund" }).catch(() => undefined);
    return res;
  }
  await logConsent(b.id, "move_refund", shown("refund"), { amountCents: dep });
  announce({ type: "cancelledByGuest", booking: res.booking });
  return { ok: true, booking: res.booking };
}

/**
 * Moved evenings whose time to choose is over: the restaurant's setting applies (stay on the new date,
 * or refund). Called by the guest's page, Gestione and the daily cron. Returns how many it handled; never throws.
 */
export async function applyEventChangeDeadlines(bookings: Booking[], s?: Settings): Promise<number> {
  const due = bookings.filter((b) => b.event_change?.type === "moved" && b.event_change.choice === "pending" && b.event_change.deadline && Date.now() > Date.parse(b.event_change.deadline) && isActive(b));
  if (!due.length) return 0;
  const settings = s ?? (await repo().getSettings());
  for (const b of due) {
    try {
      const c = b.event_change!;
      const rule = noChoiceFor(settings, c.kind);
      // only if the guest hasn't chosen in the meantime
      const claimed = await repo().setEventChange(b.id, { ...c, choice: "default", chosen_at: now() }, undefined, { at: c.at, choice: "pending" });
      if (!claimed) continue;
      if (rule === "refund") {
        const res = await cancelWithDeposit(claimed, "staff", true);
        if (!res.ok) {
          await repo().setEventChange(b.id, c, undefined, { at: c.at, choice: "default" }).catch(() => undefined);
          throw new Error(res.error);
        }
      }
      await logConsent(b.id, "move_default", rule === "stay" ? "Nessuna scelta entro la scadenza: la prenotazione resta sulla nuova data (condizioni, punto 11.4)." : "Nessuna scelta entro la scadenza: caparra rimborsata e prenotazione annullata (condizioni, punto 11.4).", { fromClient: false, amountCents: b.payment?.deposit_cents ?? null });
    } catch (e) {
      await logError("Scadenza della scelta non applicata", e, { booking: b.id });
    }
  }
  return due.length;
}
