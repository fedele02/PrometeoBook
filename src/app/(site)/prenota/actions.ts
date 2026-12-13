"use server";

import { after } from "next/server";
import { z } from "zod";
import { BIRTHDAY_CONSENT, isBirthdayKey } from "@/lib/birthday";
import { birthdayDatesFor, findInvite } from "@/lib/birthday-booking";
import { blocked, clientIp, miss } from "@/lib/guess-guard";
import { birthdayStatus, coversByService, guestCanManage, isActive, onlineStatus, phoneKey, sameServiceBooking } from "@/lib/customers";
import { repo } from "@/lib/data";
import { OnlyEventError, SlotFullError } from "@/lib/data/repo";
import { eventServices, eventsOnDate, slotOf, type EventSlot } from "@/lib/event";
import { checkEventBooking, eventById, eventMaxCovers, onlyEventMessage, onlyEventsAt } from "@/lib/event-booking";
import { announce } from "@/lib/events";
import { isWhatsappAuto, sendWhatsappOrAlert, verifyGuestPhone } from "@/lib/whatsapp";
import { promotionFor } from "@/lib/promotions";
import { dayState, formatDateLong, isBookableDate, isValidDate, serviceLabel, slotsForDate } from "@/lib/time";
import type { AppliedPromotion, EventService, EventSettings, OnlineStatus, Settings } from "@/lib/types";
import { logError } from "@/lib/errors";

/** `promo`: discount of that time in percent (0 = none) */
export type Slot = { time: string; free: boolean; promo: number };

/** What the guest needs to know about an event: shown on cards, invitations and the booking page. */
export type EventNote = { id: string; slug: string; title: string; price: number; service: EventService; dates: string[]; only: boolean };

export type AvailService = {
  label: string;
  /** the service (lunch or dinner) has no room left for this many guests */
  full: boolean;
  /** the seats of the event in this service are gone (event bookings only) */
  eventFull?: boolean;
  slots: Slot[];
  /** events of the day in this service; with `only` set, normal tables are not accepted and `slots` is empty */
  events?: EventNote[];
};
export type Availability = { closed: true; reason: string } | { closed: false; services: AvailService[] };

const noteOf = (e: EventSettings): EventNote => ({ id: e.id, slug: e.slug, title: e.title, price: e.price, service: e.service, dates: e.dates, only: e.only_event });
const slotName = (label: string): EventSlot => (label === "Pranzo" ? "lunch" : "dinner");

/**
 * Free times for a date. When a guest is changing their booking, pass its token:
 * the seats it already holds count as free for them.
 */
export async function getAvailability(date: string, people: number, token?: string): Promise<Availability> {
  if (!isValidDate(date)) return { closed: true, reason: "Data non valida" };
  const r = repo();
  const s = await r.getSettings();
  if (!s.booking.enabled) return { closed: true, reason: "Le prenotazioni online sono sospese" };
  const state = dayState(s, date);
  if (state.closed) return { closed: true, reason: state.reason };
  if (!isBookableDate(s, date)) return { closed: true, reason: "Data non prenotabile" };

  const services = slotsForDate(s, date);
  if (!services.length) return { closed: true, reason: "Per oggi non ci sono più orari disponibili" };

  const own = token ? await r.getBookingByToken(token) : null;
  // seats are counted per service: lunch and dinner of the day, whatever the time
  const taken = coversByService(await r.coversByTime(date, own?.id));
  const max = s.booking.maxCoversPerService;
  return {
    closed: false,
    services: services.map((svc) => {
      const full = (taken[svc.label] ?? 0) + people > max;
      const events = eventsOnDate(s.events, date).filter((e) => eventServices(e).includes(slotName(svc.label)));
      // "only event" service: no normal times, the guest is sent to the event
      if (events.some((e) => e.only_event)) return { label: svc.label, full: false, slots: [], events: events.map(noteOf) };
      return {
        label: svc.label,
        full,
        slots: svc.times.map((time) => ({ time, free: !full, promo: promotionFor(s, date, time)?.percent ?? 0 })),
        ...(events.length ? { events: events.map(noteOf) } : {}),
      };
    }),
  };
}

/**
 * Free times of an event evening: only the services of the event, with the seats of the service and
 * of the event itself (`eventFull`). No promotions: the event has its own menu and price.
 */
export async function getEventAvailability(eventId: string, date: string, people: number): Promise<Availability> {
  if (!isValidDate(date)) return { closed: true, reason: "Data non valida" };
  const r = repo();
  const s = await r.getSettings();
  if (!s.booking.enabled) return { closed: true, reason: "Le prenotazioni online sono sospese" };
  const e = eventById(s.events, eventId);
  if (!e || !e.enabled || !e.dates.includes(date)) return { closed: true, reason: "Questo evento non è disponibile in questa data" };
  if (!isBookableDate(s, date)) return { closed: true, reason: "Data non prenotabile" };

  const services = slotsForDate(s, date).filter((svc) => eventServices(e).includes(slotName(svc.label)));
  if (!services.length) return { closed: true, reason: "Per questa serata non ci sono più orari disponibili" };

  const day = await r.listBookings(date, date);
  const taken = coversByService(await r.coversByTime(date));
  const max = s.booking.maxCoversPerService;
  return {
    closed: false,
    services: services.map((svc) => {
      const cap = eventMaxCovers(e, slotName(svc.label));
      const held = day.filter((b) => b.event_id === e.id && isActive(b) && serviceLabel(b.time) === svc.label).reduce((n, b) => n + b.people, 0);
      const eventFull = cap > 0 && held + people > cap;
      const full = eventFull || (taken[svc.label] ?? 0) + people > max;
      return { label: svc.label, full, eventFull, slots: svc.times.map((time) => ({ time, free: !full, promo: 0 })) };
    }),
  };
}

const phone = z
  .string()
  .transform((v) => v.replace(/[\s().-]/g, ""))
  .refine((v) => /^\+?\d{6,15}$/.test(v), "Controlla il numero di telefono");

const bookingSchema = z.object({
  date: z.string().refine(isValidDate),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  // up to a whole service: the service limit is checked when saving
  people: z.number().int().min(1).max(1000),
  /** booking for an event: its id (`EventSettings.id`); empty = a normal table */
  event: z.string().max(80).optional(),
  name: z.string().trim().min(2, "Scrivi il tuo nome").max(80),
  phone,
  notes: z.string().trim().max(500).default(""),
  privacy: z.literal(true, { error: "Serve il consenso per gestire la prenotazione" }),
  // optional, only with its own consent: "MM-DD" (day and month, never the year)
  birthday: z.string().default(""),
  birthdayConsent: z.boolean().default(false),
  // honeypot: real people never see nor fill this field
  website: z.string().max(0).optional(),
});

export type BookingInput = z.input<typeof bookingSchema>;
export type BookingResult =
  /** status: confirmed at once (small party) or a request for the staff; promotion: the discount saved on it */
  | { ok: true; token: string; status: OnlineStatus; promotion: AppliedPromotion | null }
  /** notOnWhatsapp: the number is not on WhatsApp, nothing was booked (the guest corrects it or calls) */
  | { ok: false; error: string; field?: string; slotFull?: boolean; notOnWhatsapp?: true; onlyEvent?: true };

/** Rules shared by a new booking and a guest's change. Returns an error or null. */
async function checkSlot(
  s: Settings,
  b: { date: string; time: string; people: number; phone: string },
  ignoreId?: string,
  /** booking for this event; null/undefined = a normal table, refused on "only event" evenings */
  eventId?: string | null,
  /** a guest's change that keeps date and time (e.g. only the guests): a table already there is not touched */
  sameSlot?: boolean,
): Promise<{ error: string; field?: string; slotFull?: boolean; onlyEvent?: true } | null> {
  if (!s.booking.enabled) return { error: "Le prenotazioni online sono momentaneamente sospese." };
  if (!isBookableDate(s, b.date)) return { error: "Questa data non è prenotabile.", field: "date" };
  if (eventId) {
    const bad = checkEventBooking(s, eventById(s.events, eventId), b.date, b.time);
    if (bad) return { error: bad, field: "date" };
  } else if (!sameSlot) {
    // a normal table in the service of an "only event" evening: sent to the event, not to a generic error
    const only = onlyEventsAt(s.events, b.date, b.time);
    if (only.length) return { error: onlyEventMessage(only[0]), field: "date", onlyEvent: true };
  }
  if (!slotsForDate(s, b.date).some((svc) => svc.times.includes(b.time)))
    return { error: "Questo orario non è più disponibile.", field: "time", slotFull: true };

  // one active booking per phone number for each service (lunch / dinner) of a day
  const existing = sameServiceBooking(await repo().listBookings(b.date, b.date), b.phone, b.date, b.time, ignoreId);
  if (existing)
    return {
      error: `Hai già una prenotazione per ${serviceLabel(b.time) === "Pranzo" ? "il pranzo" : "la cena"} di ${formatDateLong(b.date)} alle ${existing.time}. Puoi modificarla dal link “Modifica o annulla” oppure chiamarci.`,
    };
  return null;
}

const fullMessage = (time: string) =>
  `Siamo spiacenti, siamo al completo per ${serviceLabel(time) === "Pranzo" ? "il pranzo" : "la cena"} di quel giorno. Prova un altro giorno o chiamaci.`;
const eventFullMessage = "Evento al completo: i posti per questo servizio sono finiti. Chiamaci per sapere se si libera qualcosa.";

export async function submitBooking(input: BookingInput): Promise<BookingResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = String(issue.path[0] ?? "");
    if (field === "website") return { ok: true, token: "", status: "pending", promotion: null }; // silently drop bots
    return { ok: false, error: issue.message, field };
  }
  const b = parsed.data;
  if (b.birthdayConsent && !isBirthdayKey(b.birthday)) return { ok: false, error: "Scegli giorno e mese del tuo compleanno.", field: "birthday" };
  if (b.birthday && !b.birthdayConsent)
    return { ok: false, error: "Per ricevere l'offerta di compleanno spunta la casella, oppure lascia vuota la data.", field: "birthdayConsent" };
  const r = repo();
  const s = await r.getSettings();

  const event = b.event ? eventById(s.events, b.event) : null;
  const invalid = await checkSlot(s, b, undefined, b.event ? b.event : null);
  if (invalid) return { ok: false, ...invalid };

  // simple abuse guard: max 4 online bookings per phone number per day
  const since = new Date(Date.now() - 864e5).toISOString();
  if ((await r.countBookingsByPhone(b.phone, since)) >= 4)
    return { ok: false, error: "Hai già effettuato diverse prenotazioni oggi. Per modifiche chiamaci." };

  // small parties are confirmed at once, larger ones wait for the staff;
  // a service with no room left refuses the booking ("siamo al completo")
  const status = onlineStatus(s, b.people);
  // the discount of that date and time, saved on the booking as it is now
  // (an event has its own fixed menu: no promotion)
  const promotion = event ? null : promotionFor(s, b.date, b.time);
  // new numbers are checked on WhatsApp before the booking stands; known ones go straight through
  const ip = await clientIp();
  const verify = isWhatsappAuto(s) && !(await r.isKnownPhone(b.phone).catch(() => false));
  if (verify && blocked(ip)) return { ok: false, error: "Troppi tentativi con numeri non validi. Riprova più tardi o chiamaci." };
  try {
    const booking = await r.createBooking(
      { date: b.date, time: b.time, people: b.people, name: b.name, phone: b.phone, email: "", notes: b.notes, status, source: "web", promotion, ...(event ? { event_id: event.id } : {}) },
      s.booking.maxCoversPerService,
      event ? eventMaxCovers(event, slotOf(b.time)) : null,
    );
    const kind = status === "confirmed" ? "confirmed" : "requested";
    // the seats are held while WhatsApp answers; the staff hear of the booking only once it stands
    if (verify && (await verifyGuestPhone(kind, booking, s)) === "notOnWhatsapp") {
      miss(ip);
      // the guest is told nothing was booked: a failed delete must not leave silent seats taken
      await r.deleteBooking(booking.id).catch((e) => logError("Prenotazione con numero non su WhatsApp non cancellata", e, { booking: booking.id }));
      return {
        ok: false,
        field: "phone",
        error: "Questo numero non risulta su WhatsApp. Controllalo o chiamaci per prenotare.",
        notOnWhatsapp: true,
      };
    }
    after(() =>
      Promise.all([
        announce({ type: status === "confirmed" ? "autoConfirmed" : "requested", booking }),
        verify ? null : sendWhatsappOrAlert(kind, booking, s),
        s.birthday.enabled && b.birthdayConsent ? saveBirthdayConsent(b) : null,
      ]),
    );
    return { ok: true, token: booking.manage_token, status, promotion: booking.promotion ?? promotion };
  } catch (e) {
    if (e instanceof SlotFullError) return { ok: false, error: e.event ? eventFullMessage : fullMessage(b.time), field: "time", slotFull: true };
    if (e instanceof OnlyEventError) return { ok: false, error: "Per questa sera è disponibile solo il menù dell'evento. Scegli il menù per prenotare.", field: "date", onlyEvent: true };
    await logError("Prenotazione dal sito non salvata", e, { date: b.date, time: b.time, people: b.people });
    return { ok: false, error: "Si è verificato un problema. Riprova o chiamaci." };
  }
}

// ---------- the birthday link (/auguri/<code>) ----------

const birthdayBookingSchema = z.object({
  date: z.string().refine(isValidDate),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  people: z.number().int().min(1).max(1000),
  name: z.string().trim().min(2, "Scrivi il tuo nome").max(80),
  notes: z.string().trim().max(500).default(""),
  privacy: z.literal(true, { error: "Serve il consenso per gestire la prenotazione" }),
  website: z.string().max(0).optional(),
});

/**
 * Booking with the guest's birthday link: only the link's days, the phone number the
 * wishes went to, the birthday offer saved on the booking and no other promotion.
 * Otherwise the same rules as the site (service limits, auto-confirm, messages).
 */
export async function submitBirthdayBooking(code: string, input: z.input<typeof birthdayBookingSchema>): Promise<BookingResult> {
  const ip = await clientIp();
  if (blocked(ip)) return { ok: false, error: "Link non valido." };
  const parsed = birthdayBookingSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = String(issue.path[0] ?? "");
    if (field === "website") return { ok: true, token: "", status: "pending", promotion: null };
    return { ok: false, error: issue.message, field };
  }
  const b = parsed.data;
  const r = repo();
  const s = await r.getSettings();

  const invite = await findInvite(code, s);
  if (!invite) {
    miss(ip);
    return { ok: false, error: "Link non valido." };
  }
  if (invite.state === "booked") return { ok: false, error: "Con questo link hai già prenotato: trovi la prenotazione nel riepilogo." };
  if (invite.state === "expired") return { ok: false, error: "Questo link è scaduto. Per festeggiare con noi chiamaci." };
  if (!invite.dates.includes(b.date)) return { ok: false, error: "Con questo link puoi prenotare solo nei giorni indicati.", field: "date" };

  const phone = invite.contact.phone;
  const invalid = await checkSlot(s, { ...b, phone });
  if (invalid) return { ok: false, ...invalid };

  // the staff always confirms a birthday booking (and checks the offer), whatever the party size
  const status = birthdayStatus();
  try {
    const booking = await r.createBooking(
      // the offer of the wishes replaces any promotion of that day
      { date: b.date, time: b.time, people: b.people, name: b.name, phone, email: "", notes: b.notes, status, source: "web", promotion: null, birthday_offer: invite.terms.offerIt || invite.terms.offerEn || "Offerta di compleanno" },
      s.booking.maxCoversPerService,
    );
    await r.updateBirthday(invite.contact.phone_key, { invite_booking_id: booking.id });
    after(() =>
      Promise.all([
        announce({ type: status === "confirmed" ? "autoConfirmed" : "requested", booking }),
        sendWhatsappOrAlert(status === "confirmed" ? "confirmed" : "requested", booking, s),
      ]),
    );
    return { ok: true, token: booking.manage_token, status, promotion: null };
  } catch (e) {
    if (e instanceof SlotFullError) return { ok: false, error: fullMessage(b.time), field: "time", slotFull: true };
    if (e instanceof OnlyEventError) return { ok: false, error: "Per questa sera è disponibile solo il menù dell'evento: chiamaci per festeggiare con noi.", field: "date" };
    await logError("Prenotazione di compleanno non salvata", e, { date: b.date, time: b.time, people: b.people });
    return { ok: false, error: "Si è verificato un problema. Riprova o chiamaci." };
  }
}

/** The guest ticked the birthday box: one consent per phone number, renewed at every booking. Never fails the booking. */
async function saveBirthdayConsent(b: { name: string; phone: string; birthday: string }) {
  try {
    const r = repo();
    const key = phoneKey(b.phone);
    const old = (await r.listBirthdays()).find((c) => c.phone_key === key);
    await r.saveBirthday({
      phone_key: key,
      phone: b.phone,
      name: b.name,
      birthday: b.birthday,
      consent_text: BIRTHDAY_CONSENT,
      consent_at: new Date().toISOString(),
      // a new date means new wishes; the same one keeps "already sent this year" and this year's link
      last_sent_for: old?.birthday === b.birthday ? old.last_sent_for : null,
      last_error: null,
      ...(old?.birthday === b.birthday && old.invite_code
        ? { invite_code: old.invite_code, invite_for: old.invite_for, invite_booking_id: old.invite_booking_id }
        : {}),
    });
  } catch (e) {
    // e.g. the 2026-10-25 migration hasn't run yet
    await logError("Consenso compleanno non salvato", e);
  }
}

// ---------- the guest's private page (/prenotazione/<token>) ----------

const changeSchema = z.object({
  date: z.string().refine(isValidDate),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  // up to a whole service: the service limit is checked when saving
  people: z.number().int().min(1).max(1000),
  notes: z.string().trim().max(500).default(""),
});

export type GuestResult = { ok: true; status?: OnlineStatus } | { ok: false; error: string; field?: string; slotFull?: boolean };

const TOO_LATE = "Mancano poche ore: per modifiche o per annullare chiamaci.";

export async function changeMyBooking(token: string, input: z.input<typeof changeSchema>): Promise<GuestResult> {
  const parsed = changeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const change = parsed.data;
  const r = repo();
  const [s, b] = await Promise.all([r.getSettings(), r.getBookingByToken(token)]);
  if (!b) return { ok: false, error: "Prenotazione non trovata." };
  if (!guestCanManage(b, s)) return { ok: false, error: TOO_LATE };
  // an event booking is not moved online: its date, service and seats belong to the event
  if (b.event_id) return { ok: false, error: "Per modificare la prenotazione di un evento chiamaci." };

  const before = { date: b.date, time: b.time, people: b.people, notes: b.notes };
  const sameSlot = before.date === change.date && before.time === change.time;
  if (sameSlot && before.people === change.people && before.notes === change.notes) return { ok: true };

  // a birthday booking moves only between the days of its link
  const birthdayDays = await birthdayDatesFor(b, s);
  if (birthdayDays && !birthdayDays.includes(change.date))
    return { ok: false, error: "La prenotazione del compleanno si può spostare solo nei giorni del tuo link.", field: "date" };

  const invalid = await checkSlot(s, { ...change, phone: b.phone }, b.id, null, sameSlot);
  if (invalid) return { ok: false, ...invalid };

  // same rule as a new booking: a small party stays confirmed, otherwise the staff confirms again;
  // a birthday booking always goes back to the staff
  const status = birthdayDays ? birthdayStatus() : onlineStatus(s, change.people);
  try {
    // same date and time: the discount promised stays; otherwise the one of the new date and time (or none);
    // a birthday booking keeps its own offer and never takes a promotion
    const promotion = birthdayDays ? null : sameSlot ? (b.promotion ?? null) : promotionFor(s, change.date, change.time);
    const booking = await r.changeBooking(b.id, { ...change, promotion }, status, s.booking.maxCoversPerService);
    after(() =>
      Promise.all([
        announce({ type: "changed", booking, before }),
        // the guest gets the confirmation with the new details
        status === "confirmed" ? sendWhatsappOrAlert("confirmed", booking, s) : null,
      ]),
    );
    return { ok: true, status };
  } catch (e) {
    if (e instanceof SlotFullError) return { ok: false, error: fullMessage(change.time), field: "time", slotFull: true };
    await logError("Modifica del cliente non salvata", e, { booking: b.id });
    return { ok: false, error: "Si è verificato un problema. Riprova o chiamaci." };
  }
}

export async function cancelMyBooking(token: string): Promise<GuestResult> {
  const r = repo();
  const [s, b] = await Promise.all([r.getSettings(), r.getBookingByToken(token)]);
  if (!b) return { ok: false, error: "Prenotazione non trovata." };
  if (b.status === "cancelled") return { ok: true };
  if (!guestCanManage(b, s)) return { ok: false, error: TOO_LATE };
  await r.setBookingStatus(b.id, "cancelled");
  after(() => announce({ type: "cancelledByGuest", booking: { ...b, status: "cancelled" } }));
  return { ok: true };
}
