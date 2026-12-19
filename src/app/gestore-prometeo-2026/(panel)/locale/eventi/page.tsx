import { requireAdmin } from "@/lib/auth";
import { isActive } from "@/lib/customers";
import { repo } from "@/lib/data";
import { isStripeEnabled } from "@/lib/payments";
import { romeNow } from "@/lib/time";
import { isAbandoned, restCents } from "@/components/admin/DepositLine";
import type { EveningStats } from "@/components/admin/EveningChange";
import { EventManager } from "@/components/admin/EventManager";
import { listBookingsSwept } from "@/app/gestore-prometeo-2026/bookings";

export const metadata = { title: "Eventi" };

export default async function EventsPage() {
  // every page checks the login itself: a layout is not guaranteed to run with the page
  await requireAdmin();
  const settings = await repo().getSettings();
  const today = romeNow().date;

  // the bookings of every evening of every event, summed up evening by evening
  const dates = settings.events.flatMap((e) => e.dates).sort();
  const bookings = dates.length ? (await listBookingsSwept(dates[0], dates[dates.length - 1])).filter((b) => b.event_id && !isAbandoned(b)) : [];
  const stats: Record<string, EveningStats[]> = {};
  for (const e of settings.events) {
    const mine = bookings.filter((b) => b.event_id === e.id);
    stats[e.id] = [...new Set([...e.dates, ...mine.map((b) => b.date)])].sort().map((date) => {
      const day = mine.filter((b) => b.date === date);
      const active = day.filter(isActive);
      const paid = active.filter((b) => b.payment?.status === "paid");
      return {
        date,
        bookings: active.length,
        covers: active.reduce((n, b) => n + b.people, 0),
        paid: paid.length,
        deposit_cents: paid.reduce((n, b) => n + b.payment!.deposit_cents, 0),
        rest_cents: paid.reduce((n, b) => n + restCents(b.payment!), 0),
        paying: day.filter((b) => b.status === "awaiting_payment").length,
      };
    });
  }

  return (
    <EventManager initial={settings.events} settings={settings} today={today} stripe={isStripeEnabled()} stats={stats} />
  );
}
