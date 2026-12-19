"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { login, logout, requireAdmin, requireDeveloper } from "@/lib/auth";
import { CONTENT_TAG, repo } from "@/lib/data";
import { announce, pendingCount } from "@/lib/events";
import { DEFAULT_PREFS, DEVICE_COOKIE, pushToDevices } from "@/lib/push";
import { promotionFor } from "@/lib/promotions";
import { ADMIN_PATH } from "@/lib/pwa";
import { adminBookingSchema, birthdaySchema, categorySchema, categoryTextSchema, dishSchema, dishTextSchema, eventSchema, eventsSchema, firstError, settingsSchema } from "@/lib/schemas";
import type { DeclineMessage } from "@/lib/messages";
import type { BirthdaySettings, Booking, Category, Dish, EventSettings, NotifyPrefs, Promotion, PushDevice, Settings, WhatsappKind } from "@/lib/types";
import { sendBookingWhatsapp, type WhatsappOutcome } from "@/lib/whatsapp";
import { logError } from "@/lib/errors";
import { isActive } from "@/lib/customers";
import { cancelWithDeposit } from "@/lib/payments";
import { isValidDate } from "@/lib/time";

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Public pages are cached: refresh them right after any content change. */
function publish() {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}

async function guarded(fn: () => Promise<void>): Promise<ActionResult> {
  await requireAdmin();
  try {
    await fn();
    return { ok: true };
  } catch (e) {
    await logError("Salvataggio in Gestione non riuscito", e);
    return { ok: false, error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

// ---------- session ----------------------------------------------------

export async function loginAction(_: unknown, form: FormData): Promise<{ error: string } | undefined> {
  const error = await login(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (error) return { error };
  redirect("/gestore-prometeo-2026");
}

export async function logoutAction() {
  await logout();
  redirect("/gestore-prometeo-2026/login");
}

// ---------- bookings -------------------------------------------------
// The staff only answers: accept, refuse, cancel. Changing a booking is up to the guest.
// With YCloud connected the guest gets the WhatsApp message on its own; the result
// comes back to the app so a failed message can still be sent by hand.

export type AnswerResult = ActionResult & { whatsapp?: WhatsappOutcome };

const KIND_OF: Record<"confirmed" | "declined" | "cancelled", { event: "accepted" | "declined" | "cancelledByStaff"; kind: WhatsappKind }> = {
  confirmed: { event: "accepted", kind: "confirmed" },
  declined: { event: "declined", kind: "declined" },
  cancelled: { event: "cancelledByStaff", kind: "cancelled" },
};

async function answer(id: string, status: keyof typeof KIND_OF, decline?: DeclineMessage): Promise<AnswerResult> {
  await requireAdmin();
  try {
    const r = repo();
    const [b, s] = await Promise.all([r.getBooking(id), r.getSettings()]);
    if (!b) return { ok: false, error: "Prenotazione non trovata" };
    if (b.status === status) return { ok: true };
    // event bookings with a caparra: confirmed by the payment, cancelled only with an explicit choice on the money
    if (b.status === "awaiting_payment") return { ok: false, error: "Il cliente sta pagando la caparra: la prenotazione si conferma da sola quando il pagamento va a buon fine." };
    if (status !== "confirmed" && b.payment?.status === "paid") return { ok: false, error: "Questa prenotazione ha la caparra pagata: scegli se rimborsarla o trattenerla." };
    await r.setBookingStatus(id, status);
    const booking = { ...b, status };
    const { event, kind } = KIND_OF[status];
    after(() => announce({ type: event, booking }));
    const whatsapp = await sendBookingWhatsapp(kind, booking, s, { decline });
    return { ok: true, whatsapp };
  } catch (e) {
    await logError(`Risposta alla prenotazione (${status}) non salvata`, e, { booking: id });
    return { ok: false, error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

const declineSchema = z.enum(["standard", "custom"]);

export async function acceptBookingAction(id: string) {
  return answer(id, "confirmed");
}
export async function declineBookingAction(id: string, decline: DeclineMessage = "standard") {
  return answer(id, "declined", declineSchema.catch("standard").parse(decline));
}
export async function cancelBookingAction(id: string) {
  return answer(id, "cancelled");
}

/**
 * A paid event booking cancelled by the staff: the caparra goes back to the guest (`refund`) or stays
 * with the restaurant (cancelled late, no-show). The refund is made on Stripe before the booking changes.
 */
export async function cancelPaidBookingAction(id: string, refund: boolean): Promise<AnswerResult> {
  await requireAdmin();
  try {
    const r = repo();
    const [b, s] = await Promise.all([r.getBooking(id), r.getSettings()]);
    if (!b) return { ok: false, error: "Prenotazione non trovata" };
    if (b.status === "cancelled") return { ok: true };
    if (!isActive(b)) return { ok: false, error: "Questa prenotazione non è attiva: non c'è niente da annullare." };
    const res = await cancelWithDeposit(b, "staff", refund === true);
    if (!res.ok) return res;
    after(() => announce({ type: "cancelledByStaff", booking: res.booking }));
    const whatsapp = await sendBookingWhatsapp("cancelled", res.booking, s);
    return { ok: true, whatsapp };
  } catch (e) {
    await logError("Annullamento con caparra non salvato", e, { booking: id, refund });
    return { ok: false, error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export type CancelEveningResult =
  | {
      ok: true;
      cancelled: number;
      /** caparre given back, in cents */
      refunded_cents: number;
      failed: { name: string; error: string }[];
      /** cancelled bookings whose guest did not get the WhatsApp message: the staff sends it by hand */
      notify: Booking[];
    }
  | { ok: false; error: string };

/**
 * The restaurant cancels one evening of an event: every booking of that event on that day is
 * cancelled and every caparra paid is refunded in full. Bookings still being paid are let go.
 * The event itself is left as it is (the staff may remove the evening or switch it off).
 */
export async function cancelEventEveningAction(eventId: string, date: string): Promise<CancelEveningResult> {
  await requireAdmin();
  if (typeof eventId !== "string" || !eventId || !isValidDate(String(date))) return { ok: false, error: "Serata non valida" };
  try {
    const r = repo();
    const [s, day] = await Promise.all([r.getSettings(), r.listBookings(date, date)]);
    const list = day.filter((b) => b.event_id === eventId && (isActive(b) || b.status === "awaiting_payment"));
    const out = { cancelled: 0, refunded_cents: 0, failed: [] as { name: string; error: string }[], notify: [] as Booking[] };
    // one by one: a refund that fails leaves only that booking as it was
    for (const b of list) {
      try {
        const res = await cancelWithDeposit(b, "staff", true);
        if (!res.ok) {
          out.failed.push({ name: b.name, error: res.error });
          continue;
        }
        const done = res.booking;
        if (done.payment?.status === "refunded" && b.payment?.status !== "refunded") out.refunded_cents += done.payment.deposit_cents;
        // a booking still being paid was never confirmed to the guest: nothing to tell them (unless it got paid meanwhile)
        if (!isActive(b) && done.payment?.status !== "refunded") continue;
        out.cancelled++;
        after(() => announce({ type: "cancelledByStaff", booking: done }));
        const wa = await sendBookingWhatsapp("cancelled", done, s);
        if (!wa.sent) out.notify.push(done);
      } catch (e) {
        await logError("Annullamento della serata: prenotazione non annullata", e, { booking: b.id, event: eventId, date });
        out.failed.push({ name: b.name, error: e instanceof Error ? e.message : "Errore imprevisto" });
      }
    }
    revalidatePath(`${ADMIN_PATH}/locale/eventi`);
    return { ok: true, ...out };
  } catch (e) {
    await logError("Annullamento della serata non riuscito", e, { event: eventId, date });
    return { ok: false, error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

export async function deleteBookingAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  // a caparra paid on Stripe must stay traceable, whatever happened to it afterwards
  const b = await repo().getBooking(id);
  if (b?.payment?.paid_at) return { ok: false, error: "Prenotazione con caparra pagata: resta nello storico, non si può eliminare." };
  // its Stripe page could still be paid: it closes on its own when the time to pay is over
  if (b?.status === "awaiting_payment") return { ok: false, error: "Il cliente sta pagando la caparra: la prenotazione si chiude da sola se non paga." };
  return guarded(() => repo().deleteBooking(id));
}

/** Bookings taken by phone: already confirmed, no capacity check (the staff decides). */
export async function createBookingAction(input: unknown): Promise<AnswerResult> {
  await requireAdmin();
  const p = adminBookingSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const { sendWhatsapp, ...data } = p.data;
  try {
    const r = repo();
    const s = await r.getSettings();
    // phone bookings get the same discount as the site for that date and time
    const booking = await r.createBooking({ ...data, email: "", status: "confirmed", source: "admin", promotion: promotionFor(s, data.date, data.time) }, null);
    after(() => announce({ type: "phoneBooking", booking }));
    const whatsapp = sendWhatsapp ? await sendBookingWhatsapp("confirmed", booking, s) : undefined;
    return { ok: true, whatsapp };
  } catch (e) {
    await logError("Prenotazione telefonica non salvata", e);
    return { ok: false, error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

// ---------- notifications (this device) -------------------------------

const deviceSchema = z.object({
  endpoint: z.url().max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) }),
  label: z.string().trim().max(60),
});

const cookieOpts = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: ADMIN_PATH, maxAge: 60 * 60 * 24 * 400 } as const;

/** Saves this browser's push subscription and remembers it in a cookie. */
export async function registerDeviceAction(input: unknown): Promise<ActionResult & { id?: string }> {
  await requireAdmin();
  const p = deviceSchema.safeParse(input);
  if (!p.success) return { ok: false, error: "Iscrizione alle notifiche non valida" };
  const jar = await cookies();
  const r = repo();
  const known = (await r.listDevices()).find((d) => d.endpoint === p.data.endpoint || d.id === jar.get(DEVICE_COOKIE)?.value);
  const now = new Date().toISOString();
  const device: PushDevice = {
    id: known?.id ?? randomUUID(),
    endpoint: p.data.endpoint,
    p256dh: p.data.keys.p256dh,
    auth: p.data.keys.auth,
    label: p.data.label || "Dispositivo",
    prefs: known?.prefs ?? DEFAULT_PREFS,
    created_at: known?.created_at ?? now,
    last_used_at: now,
  };
  const res = await guarded(() => r.saveDevice(device));
  if (res.ok) jar.set(DEVICE_COOKIE, device.id, cookieOpts);
  return { ...res, id: device.id };
}

export async function updateDevicePrefsAction(id: string, prefs: NotifyPrefs): Promise<ActionResult> {
  return guarded(async () => {
    const r = repo();
    const d = (await r.listDevices()).find((x) => x.id === id);
    if (!d) throw new Error("Dispositivo non trovato");
    const clean = z.object({ requests: z.boolean(), changes: z.boolean(), cancellations: z.boolean(), staff: z.boolean() }).parse(prefs);
    await r.saveDevice({ ...d, prefs: clean });
  });
}

export async function removeDeviceAction(id: string): Promise<ActionResult> {
  const res = await guarded(() => repo().deleteDevice(id));
  const jar = await cookies();
  if (res.ok && jar.get(DEVICE_COOKIE)?.value === id) jar.delete({ name: DEVICE_COOKIE, path: ADMIN_PATH });
  return res;
}

/** Sends a test notification to this device only. */
export async function testPushAction(): Promise<ActionResult> {
  await requireAdmin();
  const id = (await cookies()).get(DEVICE_COOKIE)?.value;
  if (!id) return { ok: false, error: "Attiva prima le notifiche su questo dispositivo" };
  const { sent } = await pushToDevices(
    { title: "Prova notifica · Prometeo Gestione", body: "Funziona: qui arriveranno le nuove richieste.", url: ADMIN_PATH, tag: "test", badge: await pendingCount() },
    { group: "requests", onlyDevice: id },
  );
  return sent ? { ok: true } : { ok: false, error: "Notifica non inviata: riattiva le notifiche su questo dispositivo" };
}

// ---------- settings -------------------------------------------------

export async function saveSettingsAction(input: Settings): Promise<ActionResult> {
  await requireAdmin();
  const p = settingsSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const s = p.data as Settings;
  s.closures.sort((a, b) => a.date.localeCompare(b.date));
  return guarded(async () => {
    const r = repo();
    // promotions and birthdays are edited on their own page: never overwrite them from here
    const current = await r.getSettings();
    await r.saveSettings({ ...s, promotions: current.promotions, birthday: current.birthday, events: current.events });
    publish();
  });
}

/** Gestione → Promozioni: the discounts and the birthday wishes, nothing else of the settings. */
export async function savePromotionsAction(input: { promotions: Promotion[]; birthday: BirthdaySettings }): Promise<ActionResult> {
  await requireAdmin();
  const p = z.object({ promotions: settingsSchema.shape.promotions, birthday: birthdaySchema }).safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const promotions = [...p.data.promotions].sort((a, b) => a.from.localeCompare(b.from));
  return guarded(async () => {
    const r = repo();
    await r.saveSettings({ ...(await r.getSettings()), promotions, birthday: p.data.birthday });
    publish();
  });
}

/** Gestione → Eventi: the whole list of events (posters, evenings, service), nothing else of the settings. */
export async function saveEventsAction(input: EventSettings[]): Promise<ActionResult> {
  await requireAdmin();
  // one by one, so the error says which event it is about
  for (const e of Array.isArray(input) ? input : []) {
    const one = eventSchema.safeParse(e);
    if (!one.success) return { ok: false, error: `${(e as EventSettings).title || "Evento senza titolo"}: ${firstError(one.error)}` };
  }
  const p = eventsSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const events = p.data.map((e) => ({ ...e, dates: [...new Set(e.dates)].sort() }));
  return guarded(async () => {
    const r = repo();
    const current = await r.getSettings();
    // the poster of a deleted event, or an old one that was replaced, is deleted from storage
    // (a duplicated event shares the picture: it stays while any event uses it)
    const used = new Set(events.map((e) => e.image_url));
    for (const old of current.events) if (old.image_url && !used.has(old.image_url)) await r.deleteImage(old.image_url);
    await r.saveSettings({ ...current, events });
    publish();
  });
}

/** The guest no longer wants the birthday wishes (asked the staff): the date is deleted. */
export async function removeBirthdayAction(phoneKey: string): Promise<ActionResult> {
  return guarded(async () => {
    await repo().deleteBirthday(z.string().regex(/^\d{4,15}$/).parse(phoneKey));
    revalidatePath(`${ADMIN_PATH}/clienti`);
  });
}

// ---------- menu -----------------------------------------------------

export async function saveCategoryAction(input: Omit<Category, "id"> & { id?: string }): Promise<ActionResult> {
  await requireAdmin();
  const p = categorySchema.safeParse({ ...input, id: input.id || `cat-${randomUUID().slice(0, 8)}` });
  if (!p.success) return { ok: false, error: firstError(p.error) };
  return guarded(async () => {
    await repo().upsertCategory(p.data);
    publish();
  });
}

export async function deleteCategoryAction(id: string) {
  return guarded(async () => {
    const r = repo();
    const { dishes } = await r.getMenu({ includeHidden: true });
    await Promise.all(dishes.filter((d) => d.category_id === id && d.image_url).map((d) => r.deleteImage(d.image_url)));
    await r.deleteCategory(id);
    publish();
  });
}

export async function reorderCategoriesAction(ids: string[]) {
  return guarded(async () => {
    await repo().reorderCategories(ids);
    publish();
  });
}

export async function saveDishAction(input: Omit<Dish, "id"> & { id?: string }): Promise<ActionResult> {
  await requireAdmin();
  const p = dishSchema.safeParse({ ...input, id: input.id || `d-${randomUUID().slice(0, 8)}` });
  if (!p.success) return { ok: false, error: firstError(p.error) };
  return guarded(async () => {
    const r = repo();
    // drop the old photo if it was replaced
    if (input.id) {
      const old = (await r.getMenu({ includeHidden: true })).dishes.find((d) => d.id === input.id);
      if (old?.image_url && old.image_url !== p.data.image_url) await r.deleteImage(old.image_url);
    }
    await r.upsertDish(p.data);
    publish();
  });
}

export async function deleteDishAction(id: string) {
  return guarded(async () => {
    const r = repo();
    const d = (await r.getMenu({ includeHidden: true })).dishes.find((x) => x.id === id);
    if (d?.image_url) await r.deleteImage(d.image_url);
    await r.deleteDish(id);
    publish();
  });
}

export async function reorderDishesAction(ids: string[]) {
  return guarded(async () => {
    await repo().reorderDishes(ids);
    publish();
  });
}

const translationRows = z
  .array(
    z.discriminatedUnion("kind", [
      categoryTextSchema.extend({ kind: z.literal("category"), id: z.string().max(64), src: z.string().max(16) }),
      dishTextSchema.extend({ kind: z.literal("dish"), id: z.string().max(64), src: z.string().max(16) }),
    ]),
  )
  .max(1000);

/** Translations confirmed in the import preview (Menu → Traduzioni): only the `tr` field changes. */
export async function applyTranslationsAction(lang: "en", input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const p = translationRows.safeParse(input);
  if (!p.success || lang !== "en") return { ok: false, error: `Traduzioni non valide: ${p.success ? "lingua" : firstError(p.error)}` };
  return guarded(async () => {
    const r = repo();
    const { categories, dishes } = await r.getMenu({ includeHidden: true });
    const cats = new Map(categories.map((c) => [c.id, c]));
    const byId = new Map(dishes.map((d) => [d.id, d]));
    for (const row of p.data) {
      if (row.kind === "category") {
        const c = cats.get(row.id);
        if (c) await r.upsertCategory({ ...c, tr: { ...c.tr, [lang]: { name: row.name, description: row.description, src: row.src } } });
      } else {
        const d = byId.get(row.id);
        if (d) await r.upsertDish({ ...d, tr: { ...d.tr, [lang]: { name: row.name, description: row.description, price_note: row.price_note, src: row.src } } });
      }
    }
    publish();
  });
}

/** Photos arrive already resized to WebP by the browser (see ImagePicker). */
export async function uploadImageAction(form: FormData): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File)) return { ok: false, error: "Nessun file" };
  const types: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
  const ext = types[file.type];
  if (!ext) return { ok: false, error: "Formato non supportato (usa JPG, PNG o WebP)" };
  if (file.size > 5 * 1024 * 1024) return { ok: false, error: "Immagine troppo grande (max 5 MB)" };
  try {
    return { ok: true, url: await repo().uploadImage(await file.arrayBuffer(), file.type, ext) };
  } catch (e) {
    await logError("Foto non caricata", e, { type: file.type, size: file.size });
    return { ok: false, error: "Caricamento non riuscito" };
  }
}

// ---------- error log (developer only) --------------------------------

export async function clearErrorLogsAction(): Promise<ActionResult> {
  await requireDeveloper();
  try {
    await repo().clearErrorLogs();
    revalidatePath(`${ADMIN_PATH}/errori`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Errore imprevisto" };
  }
}

/** Writes a sample entry, to check that the log works end to end. */
export async function testErrorLogAction(): Promise<ActionResult> {
  const admin = await requireDeveloper();
  await logError("Errore di prova da Gestione", new Error("Questo è un errore di prova: il log funziona"), { by: admin.email });
  revalidatePath(`${ADMIN_PATH}/errori`);
  return { ok: true };
}
