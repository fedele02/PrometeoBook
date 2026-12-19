import "server-only";
import { isPaymentHeld } from "@/lib/customers";
import { repo } from "@/lib/data";
import { isStripeEnabled, sweepUnpaid } from "@/lib/payments";

/**
 * The bookings of Gestione's pages. Event bookings whose time to pay the caparra is over are
 * closed first (Stripe is asked whether they were paid in the meantime), so the page shows them right.
 */
export async function listBookingsSwept(from: string, to: string) {
  const r = repo();
  const all = await r.listBookings(from, to);
  if (!isStripeEnabled()) return all;
  const stale = all.filter((b) => b.status === "awaiting_payment" && !isPaymentHeld(b));
  if (!stale.length) return all;
  await sweepUnpaid(stale);
  return r.listBookings(from, to);
}
