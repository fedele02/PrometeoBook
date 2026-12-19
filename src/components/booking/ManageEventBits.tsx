"use client";

import Link from "next/link";
import { useState } from "react";
import { moveOutcome, moveTexts } from "@/lib/legal/event-change-text";
import { CONSENT_TEXT, TERMS_PATH } from "@/lib/legal/booking-terms";
import { formatDateLong, formatDateLongEn, formatMoment } from "@/lib/time";
import type { BookingPayment, EventChange } from "@/lib/types";
import { ErrorBox } from "./parts";

/*
 * The guest's page of an event booking with a caparra: the refund deadline, the terms accepted
 * (a durable record of them) and what the guest sees when the restaurant moves or cancels the evening.
 * Italian first, English under it in smaller text.
 */

const dayMs = 86_400_000;
/** whole days from `from` to `to` ("YYYY-MM-DD") */
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / dayMs);

/** The refund deadline, in a box that changes with the date (Rome): ok before it, gold on the last day, ember after it. */
export function RefundBanner({ pay, today }: { pay: Pick<BookingPayment, "refund_until">; today: string }) {
  const until = pay.refund_until;
  const left = daysBetween(today, until);
  const tone = left > 0 ? "border-ok bg-ok/10" : left === 0 ? "border-gold-deep bg-gold/15" : "border-ember bg-ember/10";
  const it =
    left > 0
      ? `Puoi disdire con il rimborso della caparra fino a ${formatDateLong(until)}, ore 23:59 (${left === 1 ? "manca 1 giorno" : `mancano ${left} giorni`}).`
      : left === 0
        ? "Oggi è l'ultimo giorno per disdire con il rimborso della caparra (fino alle 23:59)."
        : `Il termine per disdire con il rimborso è scaduto il ${formatDateLong(until)}: se disdici o non ti presenti, la caparra resta al ristorante.`;
  const en =
    left > 0
      ? `You can cancel with a refund of the deposit until ${formatDateLongEn(until)}, 11:59 pm (${left === 1 ? "1 day left" : `${left} days left`}).`
      : left === 0
        ? "Today is the last day to cancel with a refund of the deposit (until 11:59 pm)."
        : `The deadline to cancel with a refund passed on ${formatDateLongEn(until)}: if you cancel or do not show up, the deposit is kept by the restaurant.`;
  return (
    <div role="status" className={`mb-6 border-l-2 px-4 py-3 ${tone}`}>
      <p className="font-semibold">{it}</p>
      <p lang="en" className="mt-1 text-[0.95rem] text-ink/65">
        {en}
      </p>
    </div>
  );
}

/** "Terms accepted on [date] · version [x]", with the link to the text (and a print button on the terms page). */
export function TermsAccepted({ at, version }: { at: string; version?: string }) {
  return (
    <div className="mt-6 text-[0.95rem] leading-snug text-ink/75">
      <p>
        Condizioni accettate il {formatMoment(at, "it")}
        {version ? ` · versione ${version}` : ""}.{" "}
        <Link href={TERMS_PATH.it} target="_blank" className="whitespace-nowrap font-semibold text-ink underline underline-offset-4">
          {CONSENT_TEXT.it.link}
        </Link>
      </p>
      <p lang="en" className="mt-1 text-[0.9rem] text-ink/60">
        Terms accepted on {formatMoment(at, "en")}
        {version ? ` · version ${version}` : ""}.{" "}
        <Link href={TERMS_PATH.en} target="_blank" className="whitespace-nowrap font-semibold underline underline-offset-4">
          {CONSENT_TEXT.en.link}
        </Link>
      </p>
    </div>
  );
}

/** The restaurant moved the evening and the guest has not chosen yet: new date or refund. */
export function MovedEvening({
  change,
  eventTitle,
  deposit,
  noChoice,
  termsAt,
  pending,
  error,
  onChoose,
}: {
  change: EventChange;
  eventTitle: string;
  /** the caparra paid, or null */
  deposit: number | null;
  noChoice: "stay" | "refund";
  termsAt: string | null;
  pending: boolean;
  error: string | null;
  onChoose: (choice: "accept" | "refund") => void;
}) {
  // the refund asks for a second tap: it cancels the booking
  const [confirm, setConfirm] = useState(false);
  const it = moveTexts("it", change, eventTitle, deposit, noChoice, termsAt);
  const en = moveTexts("en", change, eventTitle, deposit, noChoice, termsAt);
  return (
    <section aria-labelledby="moved-title" className="mt-6 border-2 border-gold-deep bg-paper px-4 py-5">
      <h2 id="moved-title" className="text-[1.25rem] font-semibold leading-snug">
        {it.title}
      </h2>
      <p className="mt-2 font-semibold text-ink/80">{it.reason}</p>
      <p className="mt-2 text-ink/85">{it.body}</p>

      {!confirm ? (
        <div className="mt-5 flex flex-col gap-3">
          <button type="button" onClick={() => onChoose("accept")} disabled={pending} className="btn btn-dark w-full disabled:opacity-60">
            {pending ? "Un momento…" : it.accept}
          </button>
          <button type="button" onClick={() => setConfirm(true)} disabled={pending} className="btn btn-line w-full disabled:opacity-60">
            {it.refund}
          </button>
        </div>
      ) : (
        <div role="alertdialog" aria-labelledby="moved-confirm" className="mt-5 border border-ember/50 p-4">
          <p id="moved-confirm" className="font-semibold">
            Confermi? {deposit !== null ? "La caparra ti viene rimborsata e la prenotazione annullata." : "La prenotazione viene annullata."}
          </p>
          <p lang="en" className="mt-1 text-[0.95rem] text-ink/65">
            Are you sure? {deposit !== null ? "Your deposit is refunded and the booking cancelled." : "The booking is cancelled."}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setConfirm(false)} disabled={pending} className="btn btn-line">
              No, torna indietro
            </button>
            <button type="button" onClick={() => onChoose("refund")} disabled={pending} className="btn btn-dark disabled:opacity-60">
              {pending ? "Un momento…" : "Sì, confermo"}
            </button>
          </div>
        </div>
      )}

      {error && <ErrorBox>{error}</ErrorBox>}

      <p className="mt-4 text-[0.95rem] leading-snug text-ink/75">
        {it.note}{" "}
        <Link href={TERMS_PATH.it} target="_blank" className="whitespace-nowrap font-semibold text-ink underline underline-offset-4">
          {it.termsLink}
        </Link>
      </p>

      <details className="mt-4 border-t border-ink/15 pt-3">
        <summary className="cursor-pointer py-2 font-semibold text-ink/70">English</summary>
        <div lang="en" className="mt-2 text-[0.95rem] leading-snug text-ink/75">
          <p className="font-semibold">{en.title}</p>
          <p className="mt-1">{en.reason}</p>
          <p className="mt-1">{en.body}</p>
          <p className="mt-2">
            <span className="font-semibold">{en.accept}</span> · <span className="font-semibold">{en.refund}</span>
          </p>
          <p className="mt-2">
            {en.note}{" "}
            <Link href={TERMS_PATH.en} target="_blank" className="whitespace-nowrap font-semibold underline underline-offset-4">
              {en.termsLink}
            </Link>
          </p>
        </div>
      </details>
    </section>
  );
}

/** After the guest chose (or the deadline passed): what happens now, IT + EN. */
export function MoveOutcome({ change, status, deposit, refundUntil }: { change: EventChange; status: string; deposit: number | null; refundUntil: string | null }) {
  // no answer and the restaurant's rule was the refund: the booking is cancelled
  const c: EventChange = status === "cancelled" && change.choice === "default" ? { ...change, choice: "refund" } : change;
  return (
    <>
      <p className="mt-1 text-ink/75">{moveOutcome("it", c, deposit, refundUntil)}</p>
      <p lang="en" className="mt-1 text-[0.95rem] text-ink/60">
        {moveOutcome("en", c, deposit, refundUntil)}
      </p>
    </>
  );
}
