import { requireAdmin } from "@/lib/auth";
import { notFound } from "next/navigation";
import { repo } from "@/lib/data";
import { eventById } from "@/lib/event-booking";
import { addDays, romeNow } from "@/lib/time";
import { isWhatsappAuto, whatsappByBooking } from "@/lib/whatsapp";
import { isAbandoned } from "@/components/admin/DepositLine";
import { EventParticipants, type ParticipantRow } from "@/components/admin/EventParticipants";
import { listBookingsSwept } from "@/app/gestore-prometeo-2026/bookings";

export const metadata = { title: "Partecipanti" };

/** How far after its last evening an event's bookings are looked for (a moved evening lands at most 30 days later). */
const AFTER_DAYS = 60;

export default async function ParticipantsPage({ params }: { params: Promise<{ id: string }> }) {
  // every page checks the login itself: a layout is not guaranteed to run with the page
  await requireAdmin();
  const { id } = await params;
  const r = repo();
  const settings = await r.getSettings();
  const event = eventById(settings.events, id);
  if (!event) notFound();
  const today = romeNow().date;

  const last = [...event.dates, today].sort().at(-1)!;
  const from = event.dates[0] && event.dates[0] < today ? event.dates[0] : today;
  const mine = (await listBookingsSwept(from, addDays(last, AFTER_DAYS))).filter((b) => b.event_id === event.id && !isAbandoned(b));

  const [wa, logs] = await Promise.all([whatsappByBooking(mine.map((b) => b.id)), Promise.all(mine.map((b) => r.listConsents(b.id).catch(() => [])))]);
  const rows: ParticipantRow[] = mine.map((b, i) => ({ ...b, wa: wa[b.id] ?? [], log: logs[i] }));

  // the evenings of the event, plus any other with bookings (a moved evening, an old one)
  const dates = [...new Set([...event.dates, ...rows.map((b) => b.date)])].sort();

  return <EventParticipants event={event} rows={rows} dates={dates} settings={settings} today={today} waAuto={isWhatsappAuto(settings)} />;
}
