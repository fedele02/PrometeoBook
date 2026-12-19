/**
 * Copies the real site's content into the TEST Supabase project (the `test` branch on Vercel):
 * settings (with events and promotions), categories and dishes. Guests' data (bookings, birthdays,
 * WhatsApp log) is never copied: tests start with no bookings.
 *   npm run copy:test
 * Reads from .env.local: the real project (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY) and the
 * test one (TEST_SUPABASE_URL, TEST_SUPABASE_SECRET_KEY). Photos stay where they are (public URLs).
 */
import { createClient } from "@supabase/supabase-js";

const from = { url: process.env.NEXT_PUBLIC_SUPABASE_URL, key: process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY };
const to = { url: process.env.TEST_SUPABASE_URL, key: process.env.TEST_SUPABASE_SECRET_KEY };
if (!from.url || !from.key || !to.url || !to.key) {
  console.error("Servono in .env.local: NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY (reale), TEST_SUPABASE_URL e TEST_SUPABASE_SECRET_KEY (test).");
  process.exit(1);
}
// never the other way round: the real database is only read
if (from.url === to.url) {
  console.error("TEST_SUPABASE_URL è uguale al progetto reale: deve essere il progetto di test.");
  process.exit(1);
}
const opts = { auth: { persistSession: false } };
const real = createClient(from.url, from.key, opts);
const test = createClient(to.url, to.key, opts);

const read = async (table: "settings" | "categories" | "dishes") => {
  const r = await real.from(table).select("*");
  if (r.error) throw new Error(`lettura ${table}: ${r.error.message}`);
  return r.data;
};
const [settings, categories, dishes] = await Promise.all([read("settings"), read("categories"), read("dishes")]);

// the test project must already have supabase/schema.sql
const probe = await test.from("categories").select("id", { count: "exact", head: true });
if (probe.error) {
  console.error("Errore sul progetto di test:", probe.error.message, "\nHai eseguito supabase/schema.sql nel suo SQL Editor?");
  process.exit(1);
}

// dishes first out, categories after: a dish always points to an existing category
const wipe = async (table: "dishes" | "categories") => {
  const r = await test.from(table).delete().not("id", "is", null);
  if (r.error) throw new Error(`pulizia ${table}: ${r.error.message}`);
};
await wipe("dishes");
await wipe("categories");

for (const [label, q] of [
  ["impostazioni ed eventi", test.from("settings").upsert(settings)],
  [`${categories.length} categorie`, test.from("categories").upsert(categories)],
  [`${dishes.length} piatti`, test.from("dishes").upsert(dishes)],
] as const) {
  const r = await q;
  if (r.error) throw new Error(`${label}: ${r.error.message}`);
  console.log(`✓ ${label}`);
}
console.log("Fatto. Nel progetto di test crea anche l'utente admin (vedi README → Collegare Supabase).");
