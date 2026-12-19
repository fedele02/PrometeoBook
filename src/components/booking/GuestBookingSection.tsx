import { birthdayDatesFor } from "@/lib/birthday-booking";
import { guestCanManage } from "@/lib/customers";
import { PAYMENT_HOLD_MINUTES } from "@/lib/deposit";
import { eventById } from "@/lib/event-booking";
import { syncPayment } from "@/lib/payments";
import { TZ } from "@/lib/time";
import type { Booking, Settings } from "@/lib/types";
import { ManageBooking } from "./ManageBooking";

/** The guest's private page, at /p/<short code> (the link in the messages) and /prenotazione/<token>. */
/** "HH:MM" (Rome) until which an unpaid event booking holds its seats: what the guest is told (30 minutes). */
const payUntil = (b: Booking) =>
  new Intl.DateTimeFormat("it-IT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(Date.parse(b.created_at) + (PAYMENT_HOLD_MINUTES - 5) * 60_000);

/** `payReturn`: back from the Stripe payment page (/prenotazione/<token>?pagamento=ok|annullato). */
export async function GuestBookingSection({
  booking: saved,
  settings,
  payReturn = null,
}: {
  booking: Booking;
  settings: Settings;
  payReturn?: "ok" | "annullato" | null;
}) {
  // waiting for the caparra: Stripe says how it went, even before (or without) the webhook
  const booking = saved.status === "awaiting_payment" ? await syncPayment(saved) : saved;
  // a birthday booking can only move between the days of its link
  const onlyDates = await birthdayDatesFor(booking, settings);
  return (
    <section className="min-h-dvh bg-paper px-4 pb-20 pt-[calc(var(--header-h,4rem)+2rem)] text-ink md:pt-[calc(var(--header-h,5rem)+3.5rem)]">
      <div className="mx-auto max-w-xl">
        <h1 className="caps text-center text-[2.1rem] md:text-[2.8rem]">La tua prenotazione</h1>
        <p className="mt-2 text-center text-ink/60">
          {settings.name} {settings.subtitle} · {settings.address}, {settings.city}
        </p>
        <div className="mt-8">
          <ManageBooking
            token={booking.manage_token}
            settings={settings}
            booking={{
              date: booking.date,
              time: booking.time,
              people: booking.people,
              name: booking.name,
              phone: booking.phone,
              notes: booking.notes,
              status: booking.status,
              promotion: booking.promotion ?? null,
              birthdayOffer: booking.birthday_offer ?? null,
              // an event booking that was removed from Gestione keeps a generic "Evento"
              eventTitle: booking.event_id ? eventById(settings.events, booking.event_id)?.title || "Evento" : null,
              // what the page shows, not the Stripe references
              payment: booking.payment ? { ...booking.payment, session_id: "", payment_intent: null, terms_at: "" } : null,
              payUntil: booking.status === "awaiting_payment" ? payUntil(booking) : null,
            }}
            payReturn={payReturn}
            onlyDates={onlyDates}
            canManage={guestCanManage(booking, settings)}
          />
        </div>
      </div>
    </section>
  );
}
