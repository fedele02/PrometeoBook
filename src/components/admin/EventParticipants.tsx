"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { cancelBookingAction, type AnswerResult } from "@/app/gestore-prometeo-2026/actions";
import { isActive, isPaymentHeld } from "@/lib/customers";
import { money } from "@/lib/deposit";
import { eventServices, SERVICE_NAME, slotOf, type EventSlot } from "@/lib/event";
import { eventMaxCovers } from "@/lib/event-booking";
import { WA_STATUS_LABEL, whatsappText } from "@/lib/messages";
import { ADMIN_PATH } from "@/lib/pwa";
import { telHref, whatsappHref } from "@/lib/site";
import { capitalize, formatDateLong, formatMoment } from "@/lib/time";
import type { Booking, BookingConsent, ConsentKind, EventSettings, Settings, WhatsappMessage } from "@/lib/types";
import { IconChevron, IconNote, IconPhone, IconUsers, IconWhatsapp } from "../Icons";
import { WhatsappLog } from "./BookingsBoard";
import { DepositChip, DepositLine } from "./DepositLine";
import { ChangeChip, changeSummary } from "./EventChangeChip";
import { EveningChange, type ChangeMode, type EveningStats } from "./EveningChange";
import { PaidCancel } from "./PaidCancel";
import { STATUS } from "./status";
import { useToast } from "./ui";

/** A booking of the event with the WhatsApp messages sent to it and its acceptance log. */
export type ParticipantRow = Booking & { wa: WhatsappMessage[]; log: BookingConsent[] };

const sectionLabel = "text-[0.7rem] font-bold uppercase tracking-[0.22em]";
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const day = (d: string) => capitalize(formatDateLong(d));
const byTime = (a: Booking, b: Booking) => a.time.localeCompare(b.time) || a.created_at.localeCompare(b.created_at);
const SLOT_NAME: Record<EventSlot, string> = { lunch: "Pranzo", dinner: "Cena" };

const CONSENT_LABEL: Record<ConsentKind, string> = {
  terms: "Condizioni accettate",
  specific_approval: "Clausole approvate per iscritto",
  phone_confirmed: "Condizioni confermate al telefono",
  move_accepted: "Ha accettato la nuova data",
  move_refund: "Ha scelto il rimborso",
  move_default: "Nessuna risposta: scelta automatica",
  message: "Messaggio inviato",
};

/** Sums of one evening, in the shape the move/cancel wizard wants. */
function stats(date: string, rows: ParticipantRow[]): EveningStats {
  const onDay = rows.filter((b) => b.date === date);
  const active = onDay.filter(isActive);
  const paid = active.filter((b) => b.payment?.status === "paid");
  return {
    date,
    bookings: active.length,
    covers: active.reduce((n, b) => n + b.people, 0),
    paid: paid.length,
    deposit_cents: paid.reduce((n, b) => n + b.payment!.deposit_cents, 0),
    rest_cents: paid.reduce((n, b) => n + (b.payment!.total_cents - b.payment!.deposit_cents), 0),
    paying: onDay.filter((b) => isPaymentHeld(b)).length,
  };
}

/** Everyone who comes to an event, evening by evening and service by service, with the means to move or cancel an evening. */
export function EventParticipants({
  event,
  rows,
  dates,
  settings,
  today,
  waAuto,
}: {
  event: EventSettings;
  rows: ParticipantRow[];
  dates: string[];
  settings: Settings;
  today: string;
  waAuto: boolean;
}) {
  const [printing, setPrinting] = useState<string | null>(null);
  const title = event.title || "Evento senza titolo";

  // print one evening: the screen is hidden while printing, only the plain list stays
  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(null);
    addEventListener("afterprint", done);
    const t = setTimeout(() => window.print(), 50);
    return () => {
      clearTimeout(t);
      removeEventListener("afterprint", done);
    };
  }, [printing]);

  return (
    <>
      <div className="print:!hidden">
        <Link href={`${ADMIN_PATH}/locale/eventi`} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-cream/70 hover:text-cream">
          <IconChevron dir="left" className="h-4 w-4" /> Eventi
        </Link>
        <div className="mb-6 mt-1">
          <h1 className="font-display text-[1.7rem] leading-tight tracking-[0.06em] md:text-[2.1rem]">{title}</h1>
          <p className="mt-1 text-cream/60">Partecipanti, serata per serata.</p>
        </div>

        {dates.length === 0 ? (
          <p className="rounded-lg border border-white/[0.07] bg-ink-2 px-5 py-8 text-center text-cream/60">Questo evento non ha ancora serate né prenotazioni.</p>
        ) : (
          <div className="space-y-8">
            {dates.map((d) => (
              <Evening key={d} event={event} title={title} date={d} rows={rows} settings={settings} today={today} waAuto={waAuto} onPrint={() => setPrinting(d)} />
            ))}
          </div>
        )}
      </div>

      {printing && <PrintList event={event} title={title} date={printing} rows={rows} />}
    </>
  );
}

/* ---------- one evening ---------- */

function Evening({
  event,
  title,
  date,
  rows,
  settings,
  today,
  waAuto,
  onPrint,
}: {
  event: EventSettings;
  title: string;
  date: string;
  rows: ParticipantRow[];
  settings: Settings;
  today: string;
  waAuto: boolean;
  onPrint: () => void;
}) {
  const [mode, setMode] = useState<ChangeMode | null>(null);
  const mine = rows.filter((b) => b.date === date);
  const st = stats(date, rows);
  const past = date < today;
  const slots = [...new Set([...eventServices(event), ...mine.map((b) => slotOf(b.time))])].sort();
  const sample = mine.filter(isActive).sort(byTime)[0] ?? mine[0] ?? null;

  // the event is full on the new date? (event bookings only: they are the ones that count toward its seats)
  const conflict = (to: string) => {
    const msgs = slots.flatMap((slot) => {
      const max = eventMaxCovers(event, slot);
      if (!max) return [];
      const coming = mine.filter((b) => isActive(b) && slotOf(b.time) === slot).reduce((n, b) => n + b.people, 0);
      if (!coming) return [];
      const taken = rows.filter((b) => b.date === to && slotOf(b.time) === slot && (isActive(b) || isPaymentHeld(b))).reduce((n, b) => n + b.people, 0);
      return taken + coming > max ? [`${SLOT_NAME[slot]} del ${day(to)}: ${taken} coperti già prenotati su ${max}, con questi ${coming} si supera il limite.`] : [];
    });
    return msgs.length ? msgs.join(" ") : null;
  };

  return (
    <section aria-label={day(date)}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-white/[0.08] pb-2">
        <h2 className="font-display text-xl tracking-[0.06em]">
          {day(date)}
          {past && <span className="ml-2 rounded-full bg-white/10 px-2.5 py-0.5 align-middle font-sans text-xs font-semibold tracking-normal text-cream/60">Passata</span>}
        </h2>
        <button type="button" onClick={onPrint} className="btn btn-line min-h-11 px-4 text-xs">
          Stampa elenco
        </button>
      </div>

      <div className="space-y-6">
        {slots.map((slot) => (
          <Service key={slot} event={event} slot={slot} multi={slots.length > 1} rows={mine.filter((b) => slotOf(b.time) === slot)} settings={settings} today={today} waAuto={waAuto} />
        ))}
      </div>

      {!past && (
        <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
          <p className={`${sectionLabel} text-cream/60`}>Sulla serata intera</p>
          <p className="mt-1 text-sm text-cream/60">Per tutte le prenotazioni insieme. I clienti vengono avvisati.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setMode("move")} className="btn btn-gold min-h-12 text-xs">
              Sposta la serata
            </button>
            <button type="button" onClick={() => setMode("cancel")} className="btn min-h-12 border border-ember/60 text-xs text-ember hover:bg-ember/10">
              Annulla la serata
            </button>
          </div>
        </div>
      )}
      {mode && (
        <EveningChange
          open
          onClose={() => setMode(null)}
          eventId={event.id}
          title={title}
          evening={st}
          settings={settings}
          today={today}
          waAuto={waAuto}
          sample={sample}
          initialMode={mode}
          conflict={conflict}
        />
      )}
    </section>
  );
}

/* ---------- one service of the evening ---------- */

function Service({
  event,
  slot,
  multi,
  rows,
  settings,
  today,
  waAuto,
}: {
  event: EventSettings;
  slot: EventSlot;
  multi: boolean;
  rows: ParticipantRow[];
  settings: Settings;
  today: string;
  waAuto: boolean;
}) {
  const [showLost, setShowLost] = useState(false);
  const list = [...rows].sort(byTime);
  const active = list.filter(isActive);
  const paying = list.filter((b) => b.status === "awaiting_payment" && isPaymentHeld(b));
  const lost = list.filter((b) => b.status === "cancelled" || b.status === "declined");
  const covers = active.reduce((n, b) => n + b.people, 0);
  const paid = active.filter((b) => b.payment?.status === "paid");
  const max = eventMaxCovers(event, slot);
  const held = covers + paying.reduce((n, b) => n + b.people, 0);

  const tiles = [
    { label: "Prenotazioni", value: String(active.length) },
    { label: "Coperti", value: String(covers) },
    ...(paid.length > 0 || event.deposit_percent > 0 ? [{ label: "Caparre incassate", value: money(paid.reduce((n, b) => n + b.payment!.deposit_cents, 0)) }] : []),
    ...(max > 0 ? [{ label: "Posti liberi", value: String(Math.max(0, max - held)) }] : []),
  ];

  return (
    <div className="mt-4">
      {multi && <h3 className={`${sectionLabel} text-gold`}>{SLOT_NAME[slot]}</h3>}
      <dl className={`mt-2 grid gap-2 ${tiles.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3"}`}>
        {tiles.map((t) => (
          <div key={t.label} className="rounded-md bg-white/[0.04] px-3 py-2">
            <dt className="text-xs text-cream/55">{t.label}</dt>
            <dd className="text-lg font-bold tabular-nums">{t.value}</dd>
          </div>
        ))}
      </dl>
      {max > 0 && held > max && <p className="mt-1.5 text-xs font-semibold text-ember">Oltre il limite di {max} coperti per questo servizio.</p>}

      {active.length === 0 ? (
        <p className="mt-3 rounded-xl border border-white/[0.07] bg-ink-2 px-5 py-5 text-center text-cream/60">Nessuna prenotazione per questo servizio.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {active.map((b) => (
            <Participant key={b.id} b={b} settings={settings} today={today} waAuto={waAuto} />
          ))}
        </ul>
      )}

      {paying.length > 0 && (
        <div className="mt-3 rounded-xl border border-dashed border-white/15 px-4 py-3">
          <p className="text-sm font-semibold text-cream/70">Stanno pagando la caparra · {paying.length}</p>
          <p className="text-xs text-cream/50">Non sono ancora prenotazioni: lo diventano quando il pagamento va a buon fine, altrimenti spariscono da sole.</p>
          <ul className="mt-2 space-y-1 text-sm text-cream/65">
            {paying.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-x-2.5">
                <span className="font-semibold tabular-nums text-cream/75">{b.time}</span>
                <span className="min-w-0 truncate">{b.name}</span>
                <span className="inline-flex items-center gap-1">
                  <IconUsers className="h-3.5 w-3.5" /> {b.people}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {lost.length > 0 && (
        <div className="mt-3">
          <button type="button" onClick={() => setShowLost(!showLost)} aria-expanded={showLost} className="min-h-11 text-sm font-semibold text-cream/55 underline underline-offset-4">
            {showLost ? "Nascondi" : "Mostra"} annullate e rimborsate ({lost.length})
          </button>
          {showLost && (
            <ul className="mt-1 space-y-2">
              {lost.map((b) => (
                <Participant key={b.id} b={b} settings={settings} today={today} waAuto={waAuto} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- one booking ---------- */

function Participant({ b, settings, today, waAuto }: { b: ParticipantRow; settings: Settings; today: string; waAuto: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, start] = useTransition();
  const st = STATUS[b.status];
  const gone = !isActive(b);
  const paid = b.payment?.status === "paid" ? b.payment : null;
  const change = changeSummary(b, settings);
  // the latest notice about a moved or cancelled evening, and how it went
  const notice = b.wa
    .filter((m) => m.kind === "eventMoved" || m.kind === "eventCancelled")
    .sort((x, y) => y.created_at.localeCompare(x.created_at))[0];
  const waFailed = b.wa.some((m) => m.status === "failed");

  const cancel = () =>
    start(async () => {
      const res: AnswerResult = await cancelBookingAction(b.id);
      if (!res.ok) return toast(res.error ?? "Errore", "error");
      const wa = res.whatsapp;
      if (wa && !wa.sent && !wa.skipped) toast(`Annullata, ma WhatsApp non inviato: ${wa.error}`, "error");
      else toast(wa?.sent ? "Annullata · cliente avvisato su WhatsApp" : "Prenotazione annullata");
      router.refresh();
    });

  return (
    <li id={`row-${b.id}`} className={`rounded-xl border border-white/[0.07] bg-ink-2 ${gone ? "opacity-70" : ""}`}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-14 w-full items-start gap-2 px-3 py-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="text-base font-bold tabular-nums">{b.time}</span>
            <span className="min-w-0 truncate text-[1.05rem] font-semibold">{b.name}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-gold-light">
              <IconUsers className="h-4 w-4" /> {b.people}
            </span>
          </span>
          <span className="mt-1 block truncate text-sm text-cream/60">{b.phone}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {b.status !== "confirmed" && <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>}
            <DepositChip b={b} today={today} />
            <ChangeChip b={b} s={settings} />
            {notice && (
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${notice.status === "failed" ? "bg-ember/20 text-ember" : "bg-white/[0.06] text-cream/70"}`}>
                Avviso WhatsApp: {WA_STATUS_LABEL[notice.status]}
              </span>
            )}
            {!notice && waFailed && <span className="rounded-full bg-ember/20 px-2.5 py-0.5 text-xs font-semibold text-ember">WhatsApp non inviato</span>}
          </span>
        </span>
        <IconChevron dir={open ? "up" : "down"} className="mt-1 h-5 w-5 shrink-0 text-cream/40" />
      </button>

      {b.notes && !open && (
        <p className="mx-3 mb-3 flex items-start gap-2 rounded-lg bg-gold/10 px-3 py-2 text-[0.95rem] font-medium italic text-gold-light">
          <IconNote className="mt-0.5 h-4 w-4 shrink-0 not-italic" /> <span className="min-w-0 break-words">“{b.notes}”</span>
        </p>
      )}

      {open && (
        <div className="space-y-3 border-t border-white/[0.06] px-3 pb-3 pt-3 text-sm">
          {b.notes && (
            <p className="flex items-start gap-2 rounded-lg bg-gold/10 px-3 py-2 text-[0.95rem] font-medium italic text-gold-light">
              <IconNote className="mt-0.5 h-4 w-4 shrink-0 not-italic" /> <span className="min-w-0 break-words">“{b.notes}”</span>
            </p>
          )}
          <p className="break-words text-cream/70">
            {b.phone}
            {b.email && (
              <>
                {" · "}
                <a href={`mailto:${b.email}`} className="underline underline-offset-4">
                  {b.email}
                </a>
              </>
            )}
          </p>
          <DepositLine b={b} today={today} />
          {change && <p className="rounded-lg bg-white/[0.05] px-3 py-2 text-cream/80">{change.line}.</p>}
          {b.wa.length > 0 && <WhatsappLog b={b} settings={settings} />}

          <div className="flex flex-wrap gap-2">
            <a href={telHref(b.phone)} className="btn btn-line min-h-11 px-4 text-xs text-cream/85">
              <IconPhone className="h-4 w-4" /> Chiama
            </a>
            <a href={whatsappHref(b.phone)} target="_blank" rel="noopener" className="btn btn-line min-h-11 px-4 text-xs text-cream/85">
              <IconWhatsapp className="h-4 w-4" /> WhatsApp
            </a>
            {b.status === "pending" && (
              <Link href={`${ADMIN_PATH}?date=${b.date}#row-${b.id}`} className="btn btn-gold min-h-11 px-4 text-xs">
                Rispondi alla richiesta
              </Link>
            )}
          </div>

          {b.status === "confirmed" &&
            (confirming && paid ? (
              <PaidCancel b={b} p={paid} settings={settings} today={today} onClose={() => setConfirming(false)} />
            ) : confirming ? (
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setConfirming(false)} className="btn btn-line min-h-11 text-xs text-cream/85">
                  No
                </button>
                {waAuto ? (
                  <button type="button" disabled={busy} onClick={cancel} className="btn min-h-11 bg-ember text-xs text-ink disabled:opacity-60">
                    {busy ? "Invio…" : "Sì, annulla e avvisa"}
                  </button>
                ) : (
                  <a href={whatsappHref(b.phone, whatsappText("cancelled", b, settings))} target="_blank" rel="noopener" onClick={cancel} className="btn min-h-11 bg-ember text-xs text-ink">
                    <IconWhatsapp className="h-4 w-4" /> Annulla e avvisa
                  </a>
                )}
              </div>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="min-h-11 text-sm font-semibold text-ember underline underline-offset-4">
                Annulla questa prenotazione
              </button>
            ))}

          <div>
            <button type="button" onClick={() => setLog(!log)} aria-expanded={log} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-cream/70 underline underline-offset-4">
              Registro delle accettazioni ({b.log.length})
              <IconChevron dir={log ? "up" : "down"} className="h-4 w-4" />
            </button>
            {log && <Registry log={b.log} />}
          </div>
        </div>
      )}
    </li>
  );
}

/** What the guest accepted or chose, and what we told them: read only, never edited. */
function Registry({ log }: { log: BookingConsent[] }) {
  if (log.length === 0) return <p className="mt-1 text-cream/55">Nessuna riga: la prenotazione è precedente al registro.</p>;
  return (
    <ol className="mt-1 space-y-3">
      {[...log]
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
        .map((c) => (
          <li key={c.id} className="rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2.5">
            <p className="font-semibold">{CONSENT_LABEL[c.kind]}</p>
            <p className="text-xs text-cream/55">
              {formatMoment(c.created_at)}
              {c.terms_version && ` · condizioni v${c.terms_version}`}
              {c.text_hash && ` · impronta ${c.text_hash.slice(0, 8)}`}
              {c.amount_cents != null && ` · ${money(c.amount_cents)}`}
              {c.ip && ` · IP ${c.ip}`}
            </p>
            <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-md bg-black/30 p-2 font-mono text-xs leading-relaxed text-cream/80">{c.text}</pre>
          </li>
        ))}
    </ol>
  );
}

/* ---------- the list for the dining room ---------- */

/** Plain black on white: one evening, by service and time. Shown only when printing. */
function PrintList({ event, title, date, rows }: { event: EventSettings; title: string; date: string; rows: ParticipantRow[] }) {
  const active = rows.filter((b) => b.date === date && isActive(b)).sort(byTime);
  const slots = [...new Set(active.map((b) => slotOf(b.time)))].sort();
  return (
    <div className="hidden bg-white p-6 text-black print:block">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-lg">
        {day(date)} · {SERVICE_NAME[event.service]} · {plural(active.length, "prenotazione", "prenotazioni")} · {plural(active.reduce((n, b) => n + b.people, 0), "coperto", "coperti")}
      </p>
      {slots.length === 0 && <p className="mt-6">Nessuna prenotazione.</p>}
      {slots.map((slot) => {
        const list = active.filter((b) => slotOf(b.time) === slot);
        return (
          <div key={slot} className="mt-6 break-inside-avoid">
            {slots.length > 1 && (
              <h2 className="text-lg font-bold">
                {SLOT_NAME[slot]} · {plural(list.reduce((n, b) => n + b.people, 0), "coperto", "coperti")}
              </h2>
            )}
            <table className="mt-1 w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-black">
                  <th className="py-1 pr-2">Ora</th>
                  <th className="py-1 pr-2">Nome</th>
                  <th className="py-1 pr-2 text-right">Pers.</th>
                  <th className="py-1 pr-2">Telefono</th>
                  <th className="py-1 pr-2">Caparra</th>
                  <th className="py-1">Note</th>
                </tr>
              </thead>
              <tbody>
                {list.map((b) => (
                  <tr key={b.id} className="break-inside-avoid border-b border-black/30 align-top">
                    <td className="py-1.5 pr-2 font-bold tabular-nums">{b.time}</td>
                    <td className="py-1.5 pr-2 font-semibold">{b.name}</td>
                    <td className="py-1.5 pr-2 text-right font-bold tabular-nums">{b.people}</td>
                    <td className="py-1.5 pr-2 whitespace-nowrap">{b.phone}</td>
                    <td className="py-1.5 pr-2">
                      {b.payment?.status === "paid" ? `pagata ${money(b.payment.deposit_cents)}${b.event_change?.type === "moved" && b.event_change.choice === "pending" ? ", spostata: attende risposta" : ""}` : b.payment ? "non pagata" : "—"}
                    </td>
                    <td className="py-1.5">{b.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
