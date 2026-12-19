import { euro } from "./site";
import { addDays, formatDateLong, formatDateLongEn } from "./time";
import type { BookingPayment, EventSettings } from "./types";

/*
 * The caparra confirmatoria (art. 1385 c.c.) of an event booking: amounts, refund deadline and the
 * texts the guest reads before paying, in Italian and English. Texts written by us: TO BE APPROVED
 * by the restaurant and its accountant (MILESTONE_EVENTI_ACCONTO.md, "Testo della caparra").
 */

/** Minutes an unpaid event booking holds its seats: the Stripe session lasts 31, a few more for a late webhook. */
export const PAYMENT_HOLD_MINUTES = 35;

/** Largest party that can book an event with a caparra online: bigger groups call (and can't hold a whole evening unpaid). */
export const DEPOSIT_MAX_PEOPLE = 20;

/** The event asks for a caparra: a price and a percentage. */
export const needsDeposit = (e: Pick<EventSettings, "price" | "deposit_percent">) => e.price > 0 && e.deposit_percent > 0;

export type DepositAmounts = { price_cents: number; total_cents: number; percent: number; deposit_cents: number; rest_cents: number };

/** Menu price × guests and the caparra on it, rounded to the cent. */
export function depositAmounts(e: Pick<EventSettings, "price" | "deposit_percent">, people: number): DepositAmounts {
  const price_cents = Math.round(e.price * 100);
  const total_cents = price_cents * people;
  const deposit_cents = Math.round((total_cents * e.deposit_percent) / 100);
  return { price_cents, total_cents, percent: e.deposit_percent, deposit_cents, rest_cents: total_cents - deposit_cents };
}

/** Last day ("YYYY-MM-DD", Rome) a cancellation gives the caparra back: `refund_days` before the evening. */
export const refundUntil = (e: Pick<EventSettings, "refund_days">, date: string) => addDays(date, -Math.max(1, e.refund_days || 1));

/** Cancelling today gives the caparra back. */
export const refundable = (p: Pick<BookingPayment, "refund_until">, today: string) => today <= p.refund_until;

/** "30 €", "30,50 €" / "€30", "€30.50" */
export const money = (cents: number, lang: "it" | "en" = "it") =>
  lang === "it"
    ? `${euro(cents / 100)} €`
    : `€${new Intl.NumberFormat("en-GB", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(cents / 100)}`;

export type DepositTerms = {
  title: string;
  rows: { label: string; value: string; strong?: boolean }[];
  /** the conditions, each one in plain sight (never small print) */
  lines: string[];
  /** label of the mandatory box */
  consent: string;
  /** final button */
  pay: string;
};

/**
 * Everything the guest must know before paying, in one language. `refundDay`: "YYYY-MM-DD";
 * with `today` past it (a booking made close to the evening) the caparra is said to be no longer refundable.
 */
export function depositTerms(lang: "it" | "en", a: DepositAmounts & { people: number; refundDay: string; today?: string; paid?: boolean }): DepositTerms {
  const t = termsText(lang, a);
  // once paid: the amount is "paid", and the notes about paying no longer apply
  return a.paid ? { ...t, rows: t.rows.map((r, i) => (i === 1 ? { ...r, label: r.label.replace(/da pagare ora|to pay now/, lang === "en" ? "paid" : "pagata") } : r)), lines: t.lines.slice(0, 3) } : t;
}

function termsText(lang: "it" | "en", a: DepositAmounts & { people: number; refundDay: string; today?: string }): DepositTerms {
  const m = (c: number) => money(c, lang);
  const late = !!a.today && a.today > a.refundDay;
  if (lang === "en") {
    const day = formatDateLongEn(a.refundDay);
    return {
      title: "Confirmation deposit",
      rows: [
        { label: "Menu", value: `${m(a.price_cents)} per person × ${a.people} = ${m(a.total_cents)} (VAT included)` },
        { label: `Deposit to pay now (${a.percent}%)`, value: m(a.deposit_cents), strong: true },
      ],
      lines: [
        `The deposit is not an extra charge: when you pay the bill at the end of your meal, we take it off, so you only pay the rest.`,
        late
          ? "The deadline for a refund has passed: if you cancel or do not show up, the deposit is kept by the restaurant."
          : `Cancel by ${day} (11:59 pm) and the deposit is refunded. After that date, or if you do not show up, the deposit is kept by the restaurant.`,
        "If fewer guests come, the deposit is not refunded: the amount paid is deducted from the bill.",
        "Your table is booked only once the payment has gone through.",
      ],
      consent: "I have read and accept the terms of the confirmation deposit (caparra confirmatoria, art. 1385 of the Italian Civil Code).",
      pay: `Pay the ${m(a.deposit_cents)} deposit and confirm`,
    };
  }
  const day = formatDateLong(a.refundDay);
  return {
    title: "Caparra confirmatoria",
    rows: [
      { label: "Menù", value: `${m(a.price_cents)} a persona × ${a.people} = ${m(a.total_cents)} (IVA inclusa)` },
      { label: `Caparra da pagare ora (${a.percent}%)`, value: m(a.deposit_cents), strong: true },
    ],
    lines: [
      `La caparra non è un costo in più: quando a fine pasto paghi il conto al ristorante, viene scalata e paghi solo il resto.`,
      late
        ? "Il termine per disdire con rimborso è passato: se disdici o non ti presenti, la caparra resta al ristorante."
        : `Se disdici entro ${day} (ore 23:59) la caparra ti viene rimborsata. Dopo questa data, o se non ti presenti, la caparra resta al ristorante.`,
      "Se vieni in meno persone la caparra non viene rimborsata: l'importo versato viene detratto dal conto.",
      "Il tavolo è prenotato solo quando il pagamento è andato a buon fine.",
    ],
    consent: "Ho letto e accetto le condizioni della caparra confirmatoria (art. 1385 c.c.).",
    pay: `Paga la caparra di ${m(a.deposit_cents)} e conferma`,
  };
}

/** The same terms from what was agreed on a booking. */
export const bookingDepositTerms = (lang: "it" | "en", p: BookingPayment, people: number, today?: string) =>
  depositTerms(lang, { ...p, rest_cents: p.total_cents - p.deposit_cents, people, refundDay: p.refund_until, today, paid: p.status !== "awaiting" });

/** Short status of a caparra, for the guest's page and Gestione. */
export const PAYMENT_LABEL: Record<BookingPayment["status"], { it: string; en: string }> = {
  awaiting: { it: "In attesa di pagamento", en: "Waiting for payment" },
  paid: { it: "Caparra pagata", en: "Deposit paid" },
  refunded: { it: "Caparra rimborsata", en: "Deposit refunded" },
  retained: { it: "Caparra trattenuta", en: "Deposit kept by the restaurant" },
  expired: { it: "Pagamento non completato", en: "Payment not completed" },
};
