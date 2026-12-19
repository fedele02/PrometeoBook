import "server-only";
import { randomUUID } from "node:crypto";
import { holdsSeats, phoneKey } from "../customers";
import { withEvents } from "../event";
import { seedSettings } from "../seed";
import type { BirthdayContact, Booking, BookingConsent, Category, Dish, ErrorLog, PushDevice, Settings, WhatsappMessage } from "../types";
import { createAdminClient } from "../supabase/admin";
import { OnlyEventError, SlotFullError, type Repo } from "./repo";

const BUCKET = "media";

/** Throws on error; list queries without error always return an array. */
function check<T>(res: { data: T | null; error: { message: string } | null }): NonNullable<T> {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? []) as NonNullable<T>;
}

const normDish = (d: Dish): Dish => ({
  ...d,
  price: d.price === null ? null : Number(d.price),
  tags: d.tags ?? [],
  allergens: d.allergens ?? [],
  tr: d.tr ?? {},
});
const normCategory = (c: Category): Category => ({ ...c, tr: c.tr ?? {} });

export function supabaseRepo(): Repo {
  // Server-only client with the secret key: every access goes through
  // validated server code; RLS only exposes the public menu/settings.
  const db = createAdminClient();

  return {
    kind: "supabase",

    async getSettings() {
      const res = await db.from("settings").select("data").eq("id", 1).maybeSingle();
      if (res.error) throw new Error(res.error.message);
      const s = (res.data?.data ?? {}) as Partial<Settings>;
      return withEvents({ ...seedSettings, ...s, events: s.events, booking: { ...seedSettings.booking, ...s.booking }, birthday: { ...seedSettings.birthday, ...s.birthday } }, seedSettings.events);
    },
    async saveSettings(s) {
      check(await db.from("settings").upsert({ id: 1, data: s, updated_at: new Date().toISOString() }));
    },

    async getMenu(opts) {
      let cq = db.from("categories").select("*").order("position");
      let dq = db.from("dishes").select("*").order("position");
      if (!opts?.includeHidden) {
        cq = cq.eq("visible", true);
        dq = dq.eq("visible", true);
      }
      const [c, d] = await Promise.all([cq, dq]);
      const categories = (check(c) as Category[]).map(normCategory);
      const ids = new Set(categories.map((x) => x.id));
      return { categories, dishes: (check(d) as Dish[]).map(normDish).filter((x) => ids.has(x.category_id)) };
    },
    async upsertCategory(c) {
      check(await db.from("categories").upsert(c));
    },
    async deleteCategory(id) {
      check(await db.from("categories").delete().eq("id", id));
    },
    async reorderCategories(ids) {
      await Promise.all(ids.map((id, position) => db.from("categories").update({ position }).eq("id", id)));
    },
    async upsertDish(d) {
      check(await db.from("dishes").upsert(d));
    },
    async deleteDish(id) {
      check(await db.from("dishes").delete().eq("id", id));
    },
    async reorderDishes(ids) {
      await Promise.all(ids.map((id, position) => db.from("dishes").update({ position }).eq("id", id)));
    },

    async listBookings(from, to) {
      // PostgREST returns at most 1000 rows per request: page through them
      const PAGE = 1000;
      const out: Booking[] = [];
      for (let start = 0; ; start += PAGE) {
        const page = check(
          await db
            .from("bookings")
            .select("*")
            .gte("date", from)
            .lte("date", to)
            .order("date")
            .order("time")
            .order("id")
            .range(start, start + PAGE - 1),
        ) as Booking[];
        out.push(...page);
        if (page.length < PAGE) return out;
      }
    },
    async getBooking(id) {
      const res = await db.from("bookings").select("*").eq("id", id).maybeSingle();
      if (res.error) throw new Error(res.error.message);
      return (res.data as Booking | null) ?? null;
    },
    async getBookingByToken(token) {
      // malformed tokens would make Postgres throw on the uuid cast
      if (!/^[0-9a-f-]{36}$/i.test(token)) return null;
      const res = await db.from("bookings").select("*").eq("manage_token", token).maybeSingle();
      if (res.error) throw new Error(res.error.message);
      return (res.data as Booking | null) ?? null;
    },
    async getBookingByCode(code) {
      const res = await db.from("bookings").select("*").eq("short_code", code).maybeSingle();
      if (res.error) throw new Error(res.error.message);
      return (res.data as Booking | null) ?? null;
    },
    async coversByTime(date, ignoreId) {
      // event bookings waiting for the caparra hold their seats for a while (same rule as create_booking)
      let q = db.from("bookings").select("time, people, status, created_at").eq("date", date).in("status", ["pending", "confirmed", "awaiting_payment"]);
      if (ignoreId) q = q.neq("id", ignoreId);
      const rows = check(await q) as Pick<Booking, "time" | "people" | "status" | "created_at">[];
      const out: Record<string, number> = {};
      for (const r of rows) if (holdsSeats(r)) out[r.time] = (out[r.time] ?? 0) + r.people;
      return out;
    },
    async createBooking(b, maxCovers, eventMax) {
      // The SQL function locks the service (date + lunch/dinner) so two guests can't grab the last seats
      // at the same moment; it also checks the event's seats and the "only event" evenings.
      const res = await db.rpc("create_booking", { p: { ...b, event_max: b.event_id ? (eventMax ?? null) : null }, max_covers: maxCovers });
      if (res.error) {
        if (res.error.message.includes("EVENT_FULL")) throw new SlotFullError(true);
        if (res.error.message.includes("ONLY_EVENT")) throw new OnlyEventError();
        if (res.error.message.includes("SLOT_FULL")) throw new SlotFullError();
        throw new Error(res.error.message);
      }
      return res.data as Booking;
    },
    async changeBooking(id, change, status, maxCovers) {
      // same service lock as create_booking, ignoring the booking's own seats
      const res = await db.rpc("change_booking", { p_id: id, p: { ...change, status }, max_covers: maxCovers });
      if (res.error) {
        if (res.error.message.includes("SLOT_FULL")) throw new SlotFullError();
        throw new Error(res.error.message);
      }
      return res.data as Booking;
    },
    async setBookingStatus(id, status) {
      check(await db.from("bookings").update({ status, guest_change: null }).eq("id", id));
    },
    async setBookingPayment(id, payment, status, from) {
      let q = db.from("bookings").update({ payment, ...(status ? { status, guest_change: null } : {}) }).eq("id", id);
      // only from the expected state: a webhook arriving twice changes nothing the second time
      if (from) q = q.eq("payment->>status", from);
      const rows = check(await q.select("*")) as Booking[];
      return rows[0] ?? null;
    },
    async setEventChange(id, change, move, expect) {
      let q = db.from("bookings").update({ event_change: change, ...(move ?? {}) }).eq("id", id);
      // only from the state the caller read: a concurrent choice or sweep makes this write a no-op
      if (expect) q = q.eq("event_change->>at", expect.at).eq("event_change->>choice", expect.choice ?? "");
      const rows = check(await q.select("*")) as Booking[];
      return rows[0] ?? null;
    },
    async addTermsSnapshot(t) {
      check(await db.from("terms_snapshots").upsert(t, { onConflict: "hash", ignoreDuplicates: true }));
    },
    async addConsent(c) {
      check(await db.from("booking_consents").insert(c));
    },
    async listConsents(bookingId) {
      return check(await db.from("booking_consents").select("*").eq("booking_id", bookingId).order("created_at")) as BookingConsent[];
    },
    async deleteBooking(id) {
      check(await db.from("bookings").delete().eq("id", id));
    },
    async countBookingsByPhone(phone, sinceIso) {
      const res = await db
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("phone", phone)
        .gte("created_at", sinceIso);
      if (res.error) throw new Error(res.error.message);
      return res.count ?? 0;
    },
    async isKnownPhone(phone) {
      // the same number in any format (+39 / 0039 / none): narrowed by its last digits, then compared exactly
      const key = phoneKey(phone);
      if (key.length < 6) return false;
      const found = check(await db.from("bookings").select("id, source, phone").like("phone", `%${key.slice(-6)}`).limit(500)) as {
        id: string;
        source: string;
        phone: string;
      }[];
      const rows = found.filter((b) => phoneKey(b.phone) === key);
      if (!rows.length) return false;
      if (rows.some((b) => b.source === "admin")) return true;
      const res = await db
        .from("whatsapp_messages")
        .select("id", { count: "exact", head: true })
        .in("booking_id", rows.map((b) => b.id))
        .in("status", ["delivered", "read"]);
      if (res.error) throw new Error(res.error.message);
      return (res.count ?? 0) > 0;
    },

    async listDevices() {
      return check(await db.from("push_devices").select("*").order("created_at")) as PushDevice[];
    },
    async saveDevice(d) {
      // an endpoint belongs to one device only
      check(await db.from("push_devices").delete().eq("endpoint", d.endpoint).neq("id", d.id));
      check(await db.from("push_devices").upsert(d));
    },
    async deleteDevice(id) {
      check(await db.from("push_devices").delete().eq("id", id));
    },

    async saveWhatsappMessage(m) {
      check(await db.from("whatsapp_messages").upsert(m));
    },
    async getWhatsappMessage(match) {
      const q = db.from("whatsapp_messages").select("*");
      const res = await ("id" in match ? q.eq("id", match.id) : q.eq("provider_id", match.providerId)).maybeSingle();
      if (res.error) throw new Error(res.error.message);
      return (res.data as WhatsappMessage | null) ?? null;
    },
    async updateWhatsappMessage(match, patch) {
      const q = db.from("whatsapp_messages").update({ ...patch, updated_at: new Date().toISOString() });
      const res = await ("id" in match ? q.eq("id", match.id) : q.eq("provider_id", match.providerId)).select().maybeSingle();
      if (res.error) throw new Error(res.error.message);
      return (res.data as WhatsappMessage | null) ?? null;
    },
    async listWhatsappMessages(bookingIds) {
      if (!bookingIds.length) return [];
      const out: WhatsappMessage[] = [];
      // keep URLs short: query in chunks
      for (let i = 0; i < bookingIds.length; i += 100) {
        const res = await db.from("whatsapp_messages").select("*").in("booking_id", bookingIds.slice(i, i + 100)).order("created_at");
        out.push(...(check(res) as WhatsappMessage[]));
      }
      return out;
    },

    async listBirthdays() {
      return check(await db.from("birthdays").select("*").order("birthday")) as BirthdayContact[];
    },
    async saveBirthday(c) {
      check(await db.from("birthdays").upsert(c));
    },
    async getBirthdayByInvite(code) {
      const res = await db.from("birthdays").select("*").eq("invite_code", code).maybeSingle();
      if (res.error) throw new Error(res.error.message);
      return (res.data as BirthdayContact | null) ?? null;
    },
    async updateBirthday(phoneKey, patch) {
      check(await db.from("birthdays").update(patch).eq("phone_key", phoneKey));
    },
    async deleteBirthday(phoneKey) {
      check(await db.from("birthdays").delete().eq("phone_key", phoneKey));
    },
    async deleteBirthdaysBefore(iso) {
      check(await db.from("birthdays").delete().lt("consent_at", iso));
    },

    async saveErrorLog(e) {
      check(await db.from("error_logs").insert(e));
    },
    async listErrorLogs(limit) {
      return check(await db.from("error_logs").select("*").order("created_at", { ascending: false }).limit(limit)) as ErrorLog[];
    },
    async clearErrorLogs(beforeIso) {
      // delete needs a filter: "older than" or, to empty the log, every row
      check(await db.from("error_logs").delete().lt("created_at", beforeIso ?? "9999-12-31"));
    },

    async uploadImage(bytes, contentType, ext) {
      const key = `menu/${randomUUID()}.${ext}`;
      check(await db.storage.from(BUCKET).upload(key, bytes, { contentType, cacheControl: "31536000" }));
      return db.storage.from(BUCKET).getPublicUrl(key).data.publicUrl;
    },
    async deleteImage(url) {
      const marker = `/storage/v1/object/public/${BUCKET}/`;
      const i = url.indexOf(marker);
      if (i < 0) return;
      await db.storage.from(BUCKET).remove([url.slice(i + marker.length)]);
    },
  };
}
