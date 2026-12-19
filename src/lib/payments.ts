import "server-only";
import Stripe from "stripe";
import { repo } from "./data";
import { isPaymentHeld } from "./customers";
import { bookingDepositTerms, money, refundable } from "./deposit";
import { eventById } from "./event-booking";
import { announce } from "./events";
import { logError } from "./errors";
import { capitalize, formatDateLong, romeNow } from "./time";
import type { Booking, BookingPayment, Settings } from "./types";
import { sendGuestEmail } from "./guest-email";
import { sendWhatsappOrAlert } from "./whatsapp";

/*
 * Caparra confirmatoria of the event bookings, with Stripe Checkout (card, Apple Pay, Google Pay:
 * Stripe shows the wallets on its own page). Stripe is the source of truth: a booking is confirmed
 * only when Stripe says the session is paid, by the webhook (/api/stripe/webhook) or when the guest
 * comes back to their page. Every step can run twice and changes nothing the second time.
 */

export const isStripeEnabled = () => !!process.env.STRIPE_SECRET_KEY;

let client: Stripe | null = null;
export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY non impostata");
  client ??= new Stripe(key, { appInfo: { name: "PrometeoBook" } });
  return client;
}

/** The Stripe session lasts 31 minutes (Stripe asks for at least 30); the seats are held a little longer. */
const SESSION_SECONDS = 31 * 60;

const intentId = (pi: Stripe.Checkout.Session["payment_intent"]) => (typeof pi === "string" ? pi : (pi?.id ?? null));

/**
 * Opens the Stripe Checkout page for a booking waiting for its caparra and saves the session on it.
 * `origin`: the address of the site the guest is on (they come back there).
 */
/**
 * Opens the Stripe Checkout page for a booking waiting for its caparra and saves the session on it.
 * `origin`: the address of the site the guest is on (they come back there); `lang`: the guest's language,
 * for the line under the pay button (Stripe's own page follows the browser).
 */
export async function startCheckout(b: Booking, s: Settings, origin: string, lang: "it" | "en" = "it"): Promise<string> {
  const p = b.payment;
  if (!p) throw new Error("Prenotazione senza caparra");
  const e = eventById(s.events, b.event_id);
  const title = e?.title || "Evento";
  const today = romeNow().date;
  const it = bookingDepositTerms("it", p, b.people, today);
  const en = bookingDepositTerms("en", p, b.people, today);
  const when = `${capitalize(formatDateLong(b.date))}, ore ${b.time} · ${b.people} ${b.people === 1 ? "persona" : "persone"}`;
  const session = await stripe().checkout.sessions.create(
    {
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: p.deposit_cents,
            product_data: {
              name: `Caparra confirmatoria · ${title}`,
              description: `${when}. Caparra del ${p.percent}% sul menù (${money(p.total_cents)}), scalata dal conto a fine pasto.`,
            },
          },
        },
      ],
      customer_email: b.email || undefined,
      client_reference_id: b.id,
      metadata: { booking_id: b.id },
      payment_intent_data: {
        description: `Caparra confirmatoria · ${title} · ${b.date} ${b.time} · ${b.name}`,
        metadata: { booking_id: b.id, event_id: b.event_id ?? "" },
        ...(b.email ? { receipt_email: b.email } : {}),
      },
      expires_at: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
      locale: "auto",
      // the conditions again under the pay button, in both languages (the guest accepted them on the site)
      // the conditions again under the pay button, in the guest's language (all of them were accepted on the site)
      custom_text: { submit: { message: (lang === "en" ? `${en.lines[0]} ${en.lines[1]} Terms accepted on the Prometeo website.` : `${it.lines[0]} ${it.lines[1]} Condizioni accettate sul sito di Prometeo.`).slice(0, 1200) } },
      success_url: `${origin}/prenotazione/${b.manage_token}?pagamento=ok`,
      cancel_url: `${origin}/prenotazione/${b.manage_token}?pagamento=annullato`,
    },
    { idempotencyKey: `checkout-${b.id}` },
  );
  try {
    if (!session.url) throw new Error("Stripe non ha restituito la pagina di pagamento");
    await repo().setBookingPayment(b.id, { ...p, session_id: session.id });
  } catch (e) {
    // the booking is about to be deleted: its payment page must not stay open
    await stripe().checkout.sessions.expire(session.id).catch(() => undefined);
    throw e;
  }
  return session.url;
}

/** The guest left the payment page: the same session again, while it is open. */
export async function resumeCheckout(b: Booking): Promise<string | null> {
  if (b.status !== "awaiting_payment" || !b.payment?.session_id || !isPaymentHeld(b)) return null;
  const session = await stripe().checkout.sessions.retrieve(b.payment.session_id);
  return session.status === "open" ? session.url : null;
}

/** Stripe says the session is paid: the booking is confirmed, the staff and the guest are told. */
export async function confirmPaid(session: Stripe.Checkout.Session): Promise<Booking | null> {
  if (session.payment_status !== "paid") return null;
  const id = session.metadata?.booking_id || session.client_reference_id;
  if (!id) return null;
  const r = repo();
  const b = await r.getBooking(id);
  if (!b?.payment) {
    // money in for a booking that is gone: given back, never kept without a booking
    await refundOrphan(session, "prenotazione inesistente");
    await logError("Caparra pagata per una prenotazione che non esiste più: rimborsata", undefined, { session: session.id, booking: id });
    return null;
  }
  // only the session opened for this booking, for exactly its caparra
  if ((b.payment.session_id && session.id !== b.payment.session_id) || session.amount_total !== b.payment.deposit_cents || session.currency !== "eur") {
    await refundOrphan(session, "pagamento non corrispondente alla prenotazione");
    await logError("Pagamento Stripe non corrispondente alla prenotazione: rimborsato", undefined, { session: session.id, booking: b.id, amount: session.amount_total });
    return null;
  }
  if (b.payment.status !== "awaiting" && b.payment.status !== "expired") return null; // already handled
  const payment: BookingPayment = { ...b.payment, status: "paid", session_id: session.id, payment_intent: intentId(session.payment_intent), paid_at: new Date().toISOString() };
  const done = await r.setBookingPayment(b.id, payment, "confirmed", b.payment.status);
  if (!done) return null; // the other path (webhook or return page) got there first
  // paid after its seats were let go: confirmed anyway (the money is in), the staff must check the room
  if (b.payment.status === "expired") await logError("Caparra pagata dopo la scadenza: controllare i posti", undefined, { booking: b.id, date: b.date, time: b.time });
  const s = await r.getSettings();
  // an event with a caparra has its own confirmation (event, caparra, refund deadline), on WhatsApp and by e-mail
  await Promise.all([announce({ type: "autoConfirmed", booking: done }), sendWhatsappOrAlert("eventConfirmed", done, s), sendGuestEmail("eventConfirmed", done, s)]);
  return done;
}

/** Gives back a payment that has no booking to go to (once, whatever calls it). */
async function refundOrphan(session: Stripe.Checkout.Session, reason: string) {
  const pi = intentId(session.payment_intent);
  if (!pi) return;
  await stripe()
    .refunds.create({ payment_intent: pi, metadata: { session: session.id, reason } }, { idempotencyKey: `orphan-${pi}` })
    .catch((e) => logError("Rimborso di un pagamento senza prenotazione non riuscito: farlo dalla Dashboard Stripe", e, { session: session.id }));
}

/** The time to pay is over: the booking is cancelled and its seats are free. Paid in the meantime? Confirmed. */
export async function expireUnpaid(b: Booking): Promise<Booking | null> {
  if (b.status !== "awaiting_payment" || !b.payment) return null;
  if (b.payment.session_id) {
    const session = await stripe().checkout.sessions.retrieve(b.payment.session_id);
    if (session.payment_status === "paid") return confirmPaid(session);
    if (session.status === "open") {
      try {
        await stripe().checkout.sessions.expire(session.id);
      } catch (e) {
        // paid at this very moment? Otherwise the page is still payable: nothing is closed here
        const again = await stripe().checkout.sessions.retrieve(session.id);
        if (again.payment_status === "paid") return confirmPaid(again);
        if (again.status === "open") throw e;
      }
    }
  }
  return repo().setBookingPayment(b.id, { ...b.payment, status: "expired", closed_at: new Date().toISOString() }, "cancelled", "awaiting");
}

const lastSync = new Map<string, number>();

/**
 * Back from Stripe, or the page of a booking still waiting: asks Stripe how it went, so the page is right
 * even before (or without) the webhook. Returns the booking as it is now.
 */
export async function syncPayment(b: Booking): Promise<Booking> {
  if (b.status !== "awaiting_payment" || !b.payment?.session_id || !isStripeEnabled()) return b;
  // a page reloaded again and again asks Stripe at most every 10 seconds
  const last = lastSync.get(b.id) ?? 0;
  if (Date.now() - last < 10_000) return b;
  lastSync.set(b.id, Date.now());
  if (lastSync.size > 2000) lastSync.clear();
  try {
    const session = await stripe().checkout.sessions.retrieve(b.payment.session_id);
    if (session.payment_status === "paid") return (await confirmPaid(session)) ?? (await repo().getBooking(b.id)) ?? b;
    if (session.status === "expired" || !isPaymentHeld(b)) return (await expireUnpaid(b)) ?? (await repo().getBooking(b.id)) ?? b;
  } catch (e) {
    await logError("Stato del pagamento non letto da Stripe", e, { booking: b.id });
  }
  return b;
}

/** Event bookings whose time to pay is over (the guest never came back, no webhook): let their seats go. */
export async function sweepUnpaid(bookings: Booking[]) {
  for (const b of bookings) {
    if (b.status !== "awaiting_payment" || isPaymentHeld(b)) continue;
    await expireUnpaid(b).catch((e) => logError("Prenotazione non pagata non chiusa", e, { booking: b.id }));
  }
}

/** Gives the whole caparra back on Stripe (once: the same refund is never made twice). */
async function refund(b: Booking, reason: string, attempt: string) {
  const pi = b.payment?.payment_intent;
  if (!pi) throw new Error("Pagamento Stripe non trovato su questa prenotazione");
  const intent = await stripe().paymentIntents.retrieve(pi, { expand: ["latest_charge"] });
  const charge = intent.latest_charge;
  if (charge && typeof charge !== "string" && charge.amount_refunded >= charge.amount) return;
  await stripe().refunds.create(
    { payment_intent: pi, reason: "requested_by_customer", metadata: { booking_id: b.id, reason } },
    // one key per attempt (the time it was decided): a retry after a failure is a new request, while the
    // database guard ("from paid") and the check on what Stripe already refunded keep it to one refund
    { idempotencyKey: `refund-${b.id}-${attempt}` },
  );
}

export type CancelResult = { ok: true; booking: Booking } | { ok: false; error: string };

/**
 * Cancels an event booking with its caparra.
 * - by the guest: refunded until the deadline, kept by the restaurant after it;
 * - by the staff: `refundIt` says whether the caparra goes back (always when the restaurant cancels the event).
 * A booking still waiting for payment is simply let go.
 */
export async function cancelWithDeposit(b: Booking, by: "guest" | "staff", refundIt?: boolean): Promise<CancelResult> {
  const r = repo();
  const p = b.payment;
  if (!p || p.status === "expired" || p.status === "refunded" || p.status === "retained") {
    await r.setBookingStatus(b.id, "cancelled");
    return { ok: true, booking: { ...b, status: "cancelled" } };
  }
  if (p.status === "awaiting") {
    const done = await expireUnpaid(b);
    if (done?.status === "confirmed") return cancelWithDeposit(done, by, refundIt); // paid at the last moment
    return { ok: true, booking: done ?? { ...b, status: "cancelled" } };
  }
  const giveBack = by === "guest" ? refundable(p, romeNow().date) : !!refundIt;
  const payment: BookingPayment = { ...p, status: giveBack ? "refunded" : "retained", closed_at: new Date().toISOString() };
  // the decision is taken in the database first, only from "paid": a guest and the staff cancelling at the
  // same moment cannot end with "retained" here and a refund on Stripe (the second one finds it done)
  const done = await r.setBookingPayment(b.id, payment, "cancelled", "paid");
  if (!done) {
    const now = await r.getBooking(b.id);
    return now ? { ok: true, booking: now } : { ok: false, error: "Prenotazione non trovata." };
  }
  if (giveBack) {
    try {
      await refund(b, by === "guest" ? "disdetta del cliente entro il termine" : "rimborso dal ristorante", payment.closed_at ?? "");
    } catch (e) {
      // back as it was: nothing changed for the guest
      await r.setBookingPayment(b.id, p, b.status, "refunded").catch(() => undefined);
      await logError("Rimborso della caparra non riuscito", e, { booking: b.id });
      return { ok: false, error: "Il rimborso non è riuscito: la prenotazione non è stata annullata. Riprova tra poco o chiamaci." };
    }
  }
  return { ok: true, booking: done };
}

/** A refund made from the Stripe Dashboard: the booking shows it (its status is left to the staff). */
export async function markRefunded(paymentIntentId: string) {
  const pi = await stripe().paymentIntents.retrieve(paymentIntentId);
  const id = pi.metadata?.booking_id;
  if (!id) return;
  const b = await repo().getBooking(id);
  if (!b?.payment || (b.payment.status !== "paid" && b.payment.status !== "retained")) return;
  await repo().setBookingPayment(b.id, { ...b.payment, status: "refunded", closed_at: new Date().toISOString() }, undefined, b.payment.status);
}
