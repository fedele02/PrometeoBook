"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cancelEventEveningAction, moveEventEveningAction, type CancelEveningResult } from "@/app/gestore-prometeo-2026/actions";
import { money } from "@/lib/deposit";
import { whatsappText } from "@/lib/messages";
import { whatsappHref } from "@/lib/site";
import { addDays, capitalize, formatDateLong, formatMoment, romeInstant } from "@/lib/time";
import type { Booking, EventChange, EventChangeKind, Settings } from "@/lib/types";
import { IconWhatsapp } from "../Icons";
import { FieldLabel, Modal, smallInput, useToast } from "./ui";

/** One evening of an event as Gestione sums it up (real bookings only, never the ones not paid). */
export type EveningStats = {
  date: string;
  /** confirmed or waiting for the staff */
  bookings: number;
  covers: number;
  /** bookings with the caparra paid, and their money in cents */
  paid: number;
  deposit_cents: number;
  rest_cents: number;
  /** guests paying the caparra right now */
  paying: number;
};

export type ChangeMode = "move" | "cancel";

// Same limits as the server (src/lib/event-change.ts is server-only, so they are repeated here)
const MOVE_MAX_DAYS = 30;
const REASON_MAX = 100;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const day = (d: string) => capitalize(formatDateLong(d));

const KINDS: { id: EventChangeKind; label: string; hint: string }[] = [
  { id: "force_majeure", label: "Forza maggiore", hint: "Cause non dipendenti dal ristorante e che non si potevano evitare." },
  { id: "restaurant", label: "Scelta del ristorante", hint: "Una decisione del ristorante. Le condizioni di prenotazione la trattano a parte (punto 11)." },
];

/** A stand-in for the guest, to show the message as they will read it. */
function previewBooking(sample: Booking | null, eventId: string, date: string): Booking {
  return (
    sample ?? {
      id: "anteprima",
      created_at: new Date().toISOString(),
      date,
      time: "20:30",
      people: 2,
      name: "Mario Rossi",
      phone: "",
      email: "",
      notes: "",
      status: "confirmed",
      source: "web",
      manage_token: "anteprima",
      event_id: eventId,
      payment: null,
    }
  );
}

/**
 * The restaurant moves or cancels an evening of an event, in three steps: what, why (and the words
 * the guests will read), then a summary to confirm. Afterwards, what happened guest by guest.
 */
export function EveningChange({
  open,
  onClose,
  eventId,
  title,
  evening,
  settings,
  today,
  waAuto,
  sample,
  initialMode,
  conflict,
}: {
  open: boolean;
  onClose: () => void;
  eventId: string;
  title: string;
  evening: EveningStats;
  settings: Settings;
  today: string;
  waAuto: boolean;
  /** a real booking of the evening, to build the preview of the message on */
  sample: Booking | null;
  initialMode: ChangeMode;
  /** a warning when the event is already full on that date (the staff can go on anyway) */
  conflict?: (date: string) => string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, start] = useTransition();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mode, setMode] = useState<ChangeMode>(initialMode);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [kind, setKind] = useState<EventChangeKind | null>(null);
  const [reason, setReason] = useState("");
  const [sure, setSure] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Extract<CancelEveningResult, { ok: true }> | null>(null);
  const [sent, setSent] = useState<Set<string>>(new Set());

  const moving = mode === "move";
  const maxDate = addDays(evening.date, MOVE_MAX_DAYS);
  const dateOk = !!newDate && newDate >= today && newDate <= maxDate && (newDate !== evening.date || !!newTime);
  const dateWarning = moving && newDate ? conflict?.(newDate) ?? null : null;
  const hours = settings.eventChange.deadlineHours;
  const rule = kind ? (kind === "force_majeure" ? settings.eventChange.forceMajeure : settings.eventChange.restaurant) : null;
  const waKind = moving ? "eventMoved" : "eventCancelled";

  const close = () => {
    if (busy) return;
    if (result) router.refresh();
    onClose();
  };

  // the message as the guest will read it
  const message = () => {
    const base = previewBooking(sample, eventId, evening.date);
    const time = moving && newTime ? newTime : base.time;
    const change: EventChange = {
      type: moving ? "moved" : "cancelled",
      kind: kind ?? "force_majeure",
      reason: reason.trim(),
      at: new Date().toISOString(),
      from: { date: evening.date, time: base.time },
      to: moving ? { date: newDate || evening.date, time } : null,
      deadline: moving && newDate ? new Date(romeInstant(newDate, time).getTime() - hours * 3600_000).toISOString() : null,
      choice: moving ? "pending" : null,
      chosen_at: null,
    };
    return whatsappText(waKind, { ...base, date: moving ? change.to!.date : base.date, time, event_change: change }, settings);
  };

  const go = () =>
    start(async () => {
      if (!kind) return;
      setError("");
      const res = moving
        ? await moveEventEveningAction(eventId, evening.date, { date: newDate, ...(newTime ? { time: newTime } : {}) }, kind, reason.trim())
        : await cancelEventEveningAction(eventId, evening.date, kind, reason.trim());
      if (!res.ok) {
        setError(res.error);
        return toast(res.error, "error");
      }
      setResult(res);
    });

  /* ---------- after: what happened ---------- */
  if (result) {
    const left = result.notify.filter((b) => !sent.has(b.id));
    return (
      <Modal
        open={open}
        onClose={close}
        title={moving ? "Serata spostata" : "Serata annullata"}
        footer={
          <button type="button" onClick={close} className="btn btn-gold min-h-12 w-full text-xs">
            Chiudi
          </button>
        }
      >
        <div className="space-y-4 text-[0.95rem]">
          <p className="rounded-lg bg-ok/10 px-4 py-3">
            <b className="text-ok">
              {moving ? plural(result.changed, "prenotazione spostata", "prenotazioni spostate") : plural(result.changed, "prenotazione annullata", "prenotazioni annullate")}
            </b>
            {result.refunded_cents > 0 && ` · ${money(result.refunded_cents)} di caparre rimborsate`}
            {moving && result.changed > 0 && ` · ora al ${day(newDate)}`}
          </p>
          {result.failed.length > 0 && (
            <div role="alert" className="rounded-lg bg-ember/15 px-4 py-3">
              <p className="font-semibold">
                {plural(result.failed.length, "prenotazione non cambiata", "prenotazioni non cambiate")}: riprova tra poco, le altre sono a posto
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-cream/80">
                {result.failed.map((f, i) => (
                  <li key={i}>
                    {f.name}: {f.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {result.notify.length > 0 ? (
            <div>
              <p className="font-semibold">Avvisa questi clienti su WhatsApp</p>
              <p className="text-sm text-cream/55">Il messaggio non è partito da solo: è già scritto, tocca e invia. Poi segna come fatto.</p>
              <ul className="mt-2 divide-y divide-white/[0.07]">
                {result.notify.map((b) => {
                  const done = sent.has(b.id);
                  return (
                    <li key={b.id} className={`flex min-h-12 items-center gap-2 py-2 ${done ? "opacity-50" : ""}`}>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{b.name}</span>
                        <span className="block text-sm text-cream/55">
                          {b.time} · {plural(b.people, "persona", "persone")}
                        </span>
                      </span>
                      {done ? (
                        <span className="px-2 text-sm font-semibold text-ok">Fatto</span>
                      ) : (
                        <>
                          <a href={whatsappHref(b.phone, whatsappText(waKind, b, settings))} target="_blank" rel="noopener" className="btn btn-line min-h-11 shrink-0 px-3 text-xs">
                            <IconWhatsapp className="h-4 w-4" /> Invia su WhatsApp
                          </a>
                          <button type="button" onClick={() => setSent((s) => new Set(s).add(b.id))} className="btn btn-line min-h-11 shrink-0 px-3 text-xs text-cream/80">
                            Fatto
                          </button>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
              {left.length === 0 && <p className="mt-2 text-sm font-semibold text-ok">Tutti i clienti sono stati avvisati.</p>}
            </div>
          ) : (
            result.changed > 0 && <p className="text-cream/70">Tutti i clienti sono stati avvisati dal sistema.</p>
          )}
        </div>
      </Modal>
    );
  }

  /* ---------- the three steps ---------- */
  const next = () => {
    setError("");
    setStep((s) => (s === 1 ? 2 : 3));
  };
  const canNext = step === 1 ? (moving ? dateOk : true) : !!kind && reason.trim().length > 0;
  const confirmLabel = busy
    ? moving
      ? "Sposto…"
      : "Annullo…"
    : moving
      ? "Sposta la serata"
      : evening.deposit_cents > 0
        ? `Annulla e rimborsa ${money(evening.deposit_cents)}`
        : "Annulla la serata";

  return (
    <Modal
      open={open}
      onClose={close}
      title={moving ? "Sposta la serata" : "Annulla la serata"}
      footer={
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={step === 1 ? close : () => setStep((s) => (s === 3 ? 2 : 1))} disabled={busy} className="btn btn-line min-h-12 px-5 text-xs">
            {step === 1 ? "Chiudi" : "Indietro"}
          </button>
          {step < 3 ? (
            <button type="button" onClick={next} disabled={!canNext} className="btn btn-gold min-h-12 px-3 text-xs disabled:opacity-40">
              Avanti
            </button>
          ) : (
            <button
              type="button"
              onClick={go}
              disabled={!sure || busy}
              className={`btn min-h-12 px-3 text-xs disabled:opacity-40 ${moving ? "btn-gold" : "bg-ember text-ink"}`}
            >
              {confirmLabel}
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-5 text-[0.95rem]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Passo {step} di 3</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden>
            {[1, 2, 3].map((n) => (
              <span key={n} className={`h-1 rounded-full ${n <= step ? "bg-gold" : "bg-white/10"}`} />
            ))}
          </div>
        </div>

        <p className="rounded-lg bg-white/[0.04] px-4 py-3">
          <b>{title}</b> · {day(evening.date)}
          <span className="block text-sm text-cream/60">
            {plural(evening.bookings, "prenotazione", "prenotazioni")} · {plural(evening.covers, "coperto", "coperti")}
            {evening.deposit_cents > 0 && ` · caparre ${money(evening.deposit_cents)}`}
          </span>
        </p>

        {/* 1: what */}
        {step === 1 && (
          <div className="space-y-4">
            <div role="radiogroup" aria-label="Cosa vuoi fare" className="grid grid-cols-2 gap-2">
              {(["move", "cancel"] as const).map((m) => {
                const on = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setMode(m)}
                    className={`min-h-14 rounded-xl border px-3 py-2 text-center font-semibold transition-colors ${
                      on ? (m === "move" ? "border-gold/70 bg-gold/15" : "border-ember/70 bg-ember/15") : "border-white/10 bg-white/[0.04] hover:border-white/25"
                    }`}
                  >
                    {m === "move" ? "Sposta" : "Annulla"}
                  </button>
                );
              })}
            </div>

            {moving ? (
              <div className="space-y-4">
                <p className="text-cream/70">Tutte le prenotazioni passano alla nuova data. Ogni cliente poi sceglie se tenerla o avere il rimborso della caparra.</p>
                <FieldLabel label="Nuova data" hint={`Entro ${MOVE_MAX_DAYS} giorni dalla serata, non nel passato`}>
                  <input type="date" min={today} max={maxDate} value={newDate} onChange={(e) => setNewDate(e.target.value)} className={smallInput} />
                </FieldLabel>
                <FieldLabel label="Nuovo orario (facoltativo)" hint="Se lo lasci vuoto, ognuno tiene il proprio orario">
                  <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className={smallInput} />
                </FieldLabel>
                {newDate && !dateOk && (
                  <p role="alert" className="text-sm font-semibold text-ember">
                    {newDate > maxDate ? `Al massimo ${MOVE_MAX_DAYS} giorni dopo la serata (${day(maxDate)}).` : newDate < today ? "Questa data è già passata." : "Scegli una data diversa, o un altro orario."}
                  </p>
                )}
                {dateOk && dateWarning && (
                  <p role="status" className="rounded-lg border border-gold/40 bg-gold/[0.08] px-4 py-3 text-sm">
                    {dateWarning} Puoi spostare comunque: decide il ristorante.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-cream/70">
                Tutte le prenotazioni della serata vengono annullate e ogni caparra pagata viene rimborsata per intero. Al passo 3 vedi tutto prima di confermare.
              </p>
            )}
          </div>
        )}

        {/* 2: why, and the words for the guests */}
        {step === 2 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="text-sm font-semibold text-cream/85">Perché?</legend>
              <div role="radiogroup" className="mt-2 grid gap-2">
                {KINDS.map((k) => {
                  const on = kind === k.id;
                  return (
                    <button
                      key={k.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setKind(k.id)}
                      className={`flex min-h-14 flex-col items-start justify-center rounded-xl border px-4 py-2.5 text-left transition-colors ${
                        on ? "border-gold/70 bg-gold/15" : "border-white/10 bg-white/[0.04] hover:border-white/25"
                      }`}
                    >
                      <span className="font-semibold">{k.label}</span>
                      <span className="text-sm text-cream/60">{k.hint}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <FieldLabel label="Cosa leggono i clienti" hint="Il motivo, in poche parole (es. maltempo, guasto in cucina)">
              <input value={reason} onChange={(e) => setReason(e.target.value.slice(0, REASON_MAX))} maxLength={REASON_MAX} className={smallInput} placeholder="Il motivo per i clienti" />
              <span className={`mt-1 block text-right text-xs tabular-nums ${reason.length >= REASON_MAX ? "text-ember" : "text-cream/50"}`}>
                {reason.length}/{REASON_MAX}
              </span>
            </FieldLabel>

            <div>
              <p className="text-sm font-semibold text-cream/85">Anteprima del messaggio</p>
              <p className="text-xs text-cream/50">{sample ? `Come lo legge ${sample.name}.` : "Con un nome d'esempio."}</p>
              <p className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-xl bg-chat/60 px-4 py-3 text-sm leading-relaxed">{message()}</p>
            </div>
          </div>
        )}

        {/* 3: summary */}
        {step === 3 && (
          <div className="space-y-4">
            <div className={`rounded-lg border px-4 py-3 ${moving ? "border-gold/40 bg-gold/[0.07]" : "border-ember/50 bg-ember/[0.08]"}`}>
              <p className="font-semibold">
                {moving ? `Sposti la serata a ${day(newDate)}${newTime ? ` alle ${newTime}` : ""}` : "Annulli la serata"}
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-cream/85">
                <li>
                  {plural(evening.bookings, "prenotazione", "prenotazioni")} ({plural(evening.covers, "coperto", "coperti")})
                  {moving ? "" : ", tutte annullate"}
                </li>
                {evening.paid > 0 && (
                  <li>
                    Caparre pagate: <b>{money(evening.deposit_cents)}</b> da {plural(evening.paid, "cliente", "clienti")}
                    {moving ? " (restano, salvo rimborso scelto dal cliente)" : ": rimborsate subito per intero, sulla carta con cui hanno pagato"}
                  </li>
                )}
                {evening.paying > 0 && <li>{plural(evening.paying, "cliente che sta pagando viene fermato", "clienti che stanno pagando vengono fermati")}</li>}
                {moving ? (
                  <>
                    <li>I posti passano subito alla nuova data. Se tutto va a buon fine, la data dell&apos;evento cambia da sola.</li>
                    <li>Ogni cliente sceglie sulla propria pagina, fino a {plural(hours, "ora", "ore")} prima della nuova serata: tenere la nuova data o avere il rimborso della caparra.</li>
                    <li>
                      <b>Chi non risponde:</b> {rule === "refund" ? "la caparra viene rimborsata e la prenotazione annullata" : "la prenotazione resta sulla nuova data"}.
                    </li>
                  </>
                ) : (
                  <li>La serata viene tolta dalle date dell&apos;evento.</li>
                )}
                <li>
                  {waAuto
                    ? "I clienti ricevono il messaggio su WhatsApp e, se l'invio email è attivo, anche via email. Per chi non lo riceve ti diamo il testo da inviare a mano."
                    : "I clienti ricevono il messaggio via email, se l'invio email è attivo. Per WhatsApp, dopo ti diamo i testi già scritti da inviare."}
                </li>
              </ul>
              {!moving && <p className="mt-2 text-sm font-semibold text-ember">Non si può tornare indietro: i rimborsi partono subito.</p>}
            </div>

            <p className="text-sm text-cream/60">
              Motivo: <b className="text-cream/85">{KINDS.find((k) => k.id === kind)?.label}</b> · “{reason.trim()}”
              {moving && newDate && <span className="block">Il cliente ha tempo fino a {formatMoment(new Date(romeInstant(newDate, newTime || sample?.time || "20:30").getTime() - hours * 3600_000).toISOString())}.</span>}
            </p>

            {error && (
              <p role="alert" className="rounded-lg bg-ember/15 px-4 py-3 font-semibold">
                {error}
              </p>
            )}

            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className={`mt-1 h-5 w-5 shrink-0 ${moving ? "accent-gold" : "accent-ember"}`} />
              <span>
                Ho capito: {moving ? "sposto la serata e avviso i clienti" : `annullo la serata${evening.paid > 0 ? " e rimborso tutte le caparre" : ""}`}.
              </span>
            </label>
          </div>
        )}
      </div>
    </Modal>
  );
}
