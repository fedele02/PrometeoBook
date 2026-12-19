import { isPaymentHeld } from "@/lib/customers";
import { money, PAYMENT_HOLD_MINUTES, refundable } from "@/lib/deposit";
import { formatDateLong, TZ } from "@/lib/time";
import type { Booking } from "@/lib/types";

/*
 * The caparra of an event booking as the staff reads it, in a chip (booking rows) and in a line
 * (opened booking, history). No hooks: used by server pages and client components alike.
 */

type Paid = Pick<Booking, "status" | "created_at" | "payment">;

const hhmm = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

/** "21:35": when an unpaid event booking lets its seats go. */
export const paymentDeadline = (b: Pick<Booking, "created_at">) => hhmm.format(new Date(Date.parse(b.created_at) + PAYMENT_HOLD_MINUTES * 60_000));

/** Rest of the menu to be paid at the restaurant. */
export const restCents = (p: NonNullable<Booking["payment"]>) => p.total_cents - p.deposit_cents;

/**
 * Never a real booking: the guest did not pay and the time ran out (or is over and nobody has
 * closed it yet). Gestione hides these.
 */
export const isAbandoned = (b: Paid, nowMs = Date.now()) =>
  (b.status === "cancelled" && b.payment?.status === "expired") || (b.status === "awaiting_payment" && !isPaymentHeld(b, nowMs));

type Summary = { chip: string; head: string; rest: string; cls: string; line: string };

/** Short texts and colour of the caparra, or null for a booking without one. */
export function depositSummary(b: Paid, today: string): Summary | null {
  const p = b.payment;
  if (!p) return null;
  const deposit = money(p.deposit_cents);
  switch (p.status) {
    case "awaiting":
      return {
        chip: `Attende il pagamento · fino alle ${paymentDeadline(b)}`,
        head: `Attende il pagamento della caparra (${deposit})`,
        rest: ` · scade alle ${paymentDeadline(b)}: finché non paga non è una prenotazione`,
        cls: "bg-white/[0.06] text-cream/70",
        line: "bg-white/[0.04] text-cream/70",
      };
    case "paid":
      return {
        chip: `Caparra ${deposit} pagata`,
        head: `Caparra ${deposit} pagata`,
        rest: ` · resto del menù ${money(restCents(p))} (bevande ed extra a parte)${refundable(p, today) ? ` · rimborsabile fino a ${formatDateLong(p.refund_until)}` : " · non più rimborsabile"}`,
        cls: "bg-ok/15 text-ok",
        line: "bg-ok/10 text-cream/90 [&>b]:text-ok",
      };
    case "refunded":
      return { chip: "Caparra rimborsata", head: `Caparra ${deposit} rimborsata`, rest: "", cls: "bg-white/10 text-cream/60", line: "bg-white/[0.04] text-cream/70" };
    case "retained":
      return {
        chip: "Caparra trattenuta",
        head: `Caparra ${deposit} trattenuta`,
        rest: " · resta al ristorante",
        cls: "bg-gold/15 text-gold-light",
        line: "bg-gold/10 text-cream/90 [&>b]:text-gold-light",
      };
    case "expired":
      return { chip: "Pagamento non completato", head: "Pagamento non completato", rest: " · il cliente non ha pagato la caparra", cls: "bg-white/10 text-cream/60", line: "bg-white/[0.04] text-cream/70" };
  }
}

/** Short chip in a booking row. */
export function DepositChip({ b, today }: { b: Paid; today: string }) {
  const d = depositSummary(b, today);
  if (!d) return null;
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${d.cls}`}>{d.chip}</span>;
}

/** The caparra in full: what was paid, what is left to pay in the room and until when it is refundable. */
export function DepositLine({ b, today }: { b: Paid; today: string }) {
  const d = depositSummary(b, today);
  if (!d) return null;
  return (
    <p className={`mt-2 break-words rounded-lg px-3 py-2 text-[0.95rem] ${d.line}`}>
      <b>{d.head}</b>
      {d.rest}
    </p>
  );
}
