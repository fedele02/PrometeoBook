import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { repo } from "../data";
import { logError } from "../errors";
import type { ConsentKind, Settings } from "../types";
import { bookingTerms, termsPlainText, TERMS_VERSION, type TermsLang } from "./booking-terms";

/*
 * The acceptance log (table booking_consents, append only): what a guest accepted or chose, and the
 * messages we sent them, with the exact words, the terms version and the SHA-256 of the full terms
 * text they saw, the time, IP and browser. Evidence in case of a dispute (art. 20 CAD, art. 2712 c.c.).
 */

export const sha256 = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

/** SHA-256 of the booking terms as shown to a guest in that language, with the restaurant's current data. */
export const termsHash = (lang: TermsLang, s: Settings) => sha256(termsPlainText(bookingTerms(lang, s)));

/** The caller's address and browser, when there is a request (not in webhooks and crons). */
async function client(): Promise<{ ip: string | null; user_agent: string | null }> {
  try {
    const h = await headers();
    // Vercel's own header first: the first x-forwarded-for value can be set by the caller
    const ip = h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
    return { ip: ip?.slice(0, 100) ?? null, user_agent: h.get("user-agent")?.slice(0, 400) || null };
  } catch {
    return { ip: null, user_agent: null };
  }
}

/**
 * Adds a line to the log. `terms`: the booking terms are part of what was accepted (version and hash
 * recorded, and the exact text kept once in terms_snapshots). Never throws, except with `required`:
 * what the guest accepts before paying must be on record, or the booking does not go ahead.
 */
export async function logConsent(
  bookingId: string,
  kind: ConsentKind,
  text: string,
  opts: { terms?: { lang: TermsLang; settings: Settings }; amountCents?: number | null; fromClient?: boolean; required?: boolean } = {},
) {
  try {
    const who = opts.fromClient === false ? { ip: null, user_agent: null } : await client();
    let hash: string | null = null;
    if (opts.terms) {
      const plain = termsPlainText(bookingTerms(opts.terms.lang, opts.terms.settings));
      hash = sha256(plain);
      await repo().addTermsSnapshot({ hash, version: TERMS_VERSION, lang: opts.terms.lang, text: plain });
    }
    await repo().addConsent({
      booking_id: bookingId,
      kind,
      terms_version: opts.terms ? TERMS_VERSION : null,
      text_hash: hash,
      text: text.slice(0, 4000),
      ip: who.ip,
      user_agent: who.user_agent,
      amount_cents: opts.amountCents ?? null,
    });
  } catch (e) {
    // e.g. the 2026-12-20 migration hasn't run yet
    await logError("Registro delle accettazioni non scritto", e, { booking: bookingId, kind });
    if (opts.required) throw e;
  }
}
