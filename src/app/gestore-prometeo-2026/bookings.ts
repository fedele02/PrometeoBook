import "server-only";
import { requireAdmin } from "@/lib/auth";
import { isPaymentHeld } from "@/lib/customers";
import { repo } from "@/lib/data";
import { applyEventChangeDeadlines } from "@/lib/event-change";
import { isStripeEnabled, sweepUnpaid } from "@/lib/payments";

/**
 * The bookings of Gestione's pages, brought up to date first:
 * - event bookings whose time to pay the caparra is over are closed (Stripe is asked whether they
 *   were paid in the meantime);
 * - moved evenings whose time to choose is over get the restaurant's rule (stay or refund).
 */
export async function listBookingsSwept(from: string, to: string) {
  // it can refund caparre (moved evenings past their deadline): staff only
  await requireAdmin();
  const r = repo();
  const all = await r.listBookings(from, to);
  const stale = isStripeEnabled() ? all.filter((b) => b.status === "awaiting_payment" && !isPaymentHeld(b)) : [];
  const due = all.filter((b) => b.event_change?.choice === "pending" && b.event_change.deadline && Date.now() > Date.parse(b.event_change.deadline));
  if (!stale.length && !due.length) return all;
  if (stale.length) await sweepUnpaid(stale);
  if (due.length) await applyEventChangeDeadlines(due);
  return r.listBookings(from, to);
}
