import { requireAdmin } from "@/lib/auth";
import { agoLabel, dayServices, dayStatusLine, defaultService } from "@/lib/board";
import { guestHistory, isActive, pastVisits } from "@/lib/customers";
import { repo } from "@/lib/data";
import { addDays, isValidDate, romeNow } from "@/lib/time";
import { onlyEventsAt } from "@/lib/event-booking";
import { isWhatsappAuto, whatsappByBooking } from "@/lib/whatsapp";
import { BookingsBoard, type DayChip, type MenuOnlyBooking, type Row } from "@/components/admin/BookingsBoard";
import { isAbandoned } from "@/components/admin/DepositLine";
import { listBookingsSwept } from "@/app/gestore-prometeo-2026/bookings";

export const metadata = { title: "Prenotazioni" };

export default async function BookingsPage({ searchParams }: PageProps<"/gestore-prometeo-2026">) {
  // every page checks the login itself: a layout is not guaranteed to run with the page
  await requireAdmin();
  const sp = await searchParams;
  const now = romeNow();
  const today = now.date;
  const date = typeof sp.date === "string" && isValidDate(sp.date) ? sp.date : today;

  // two years back (returning guests) and the whole bookable future (day strip)
  const from = addDays(today, -730);
  const to = addDays(today, 400);
  const [settings, listed] = await Promise.all([repo().getSettings(), listBookingsSwept(date < from ? date : from, date > to ? date : to)]);
  // event bookings never paid were never bookings: out of sight
  const all = listed.filter((b) => !isAbandoned(b));

  // days with at least one booking, plus today and the selected day
  const byDay = new Map<string, DayChip>();
  const chip = (d: string) => byDay.get(d) ?? byDay.set(d, { date: d, covers: 0, pending: 0 }).get(d)!;
  chip(today);
  chip(date);
  for (const b of all) {
    if (b.date < today || !isActive(b)) continue;
    const c = chip(b.date);
    c.covers += b.people;
    if (b.status === "pending") c.pending++;
  }
  const days = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));

  const ofDay = all.filter((b) => b.date === date);
  const wa = await whatsappByBooking(ofDay.map((b) => b.id));
  const rows: Row[] = ofDay.map((b) => ({
    ...b,
    history: guestHistory(all, b, today),
    visits: pastVisits(all, b, today).length,
    ago: agoLabel(b.created_at),
    wa: wa[b.id] ?? [],
  }));
  const services = dayServices(settings, date, ofDay);

  // normal bookings (no event) that fall in the service of an "only event" evening, from today on: handled by hand
  const menuOnly: MenuOnlyBooking[] = all
    .filter((b) => b.date >= today && isActive(b) && !b.event_id)
    .flatMap((b) => {
      const ev = onlyEventsAt(settings.events, b.date, b.time)[0];
      return ev ? [{ id: b.id, date: b.date, time: b.time, people: b.people, name: b.name, status: b.status, event: ev.title || "Evento" }] : [];
    });

  return (
    <BookingsBoard
      key={date}
      settings={settings}
      today={today}
      date={date}
      days={days}
      rows={rows}
      services={services}
      initialService={defaultService(services, ofDay, date, now)}
      statusLine={dayStatusLine(settings, date, now)}
      waAuto={isWhatsappAuto(settings)}
      menuOnly={menuOnly}
    />
  );
}
