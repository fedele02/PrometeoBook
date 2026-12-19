"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cancelEventEveningAction, type CancelEveningResult } from "@/app/gestore-prometeo-2026/actions";
import { money } from "@/lib/deposit";
import { whatsappText } from "@/lib/messages";
import { whatsappHref } from "@/lib/site";
import { capitalize, formatDateLong } from "@/lib/time";
import type { Settings } from "@/lib/types";
import { IconWhatsapp } from "../Icons";
import { Modal, useToast } from "./ui";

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

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const evening = (d: string) => capitalize(formatDateLong(d));

/**
 * The restaurant cancels an evening of an event: every booking of that evening is cancelled and
 * every caparra refunded in full. Strong confirmation first, then what happened, guest by guest.
 */
export function EventCancel({
  open,
  onClose,
  eventId,
  title,
  evenings,
  settings,
  waAuto,
}: {
  open: boolean;
  onClose: () => void;
  eventId: string;
  title: string;
  /** evenings from today on with something to cancel */
  evenings: EveningStats[];
  settings: Settings;
  waAuto: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, start] = useTransition();
  const [date, setDate] = useState(evenings.length === 1 ? evenings[0].date : "");
  const [sure, setSure] = useState(false);
  const [result, setResult] = useState<Extract<CancelEveningResult, { ok: true }> | null>(null);
  const ev = evenings.find((x) => x.date === date);

  const close = () => {
    if (busy) return;
    if (result) router.refresh();
    setResult(null);
    setSure(false);
    onClose();
  };

  const go = () =>
    start(async () => {
      if (!ev) return;
      const res = await cancelEventEveningAction(eventId, ev.date);
      if (!res.ok) return toast(res.error, "error");
      setResult(res);
    });

  if (result)
    return (
      <Modal
        open={open}
        onClose={close}
        title="Serata annullata"
        footer={
          <button type="button" onClick={close} className="btn btn-gold min-h-12 w-full text-xs">
            Fatto
          </button>
        }
      >
        <div className="space-y-4 text-[0.95rem]">
          <p className="rounded-lg bg-ok/10 px-4 py-3">
            <b className="text-ok">{plural(result.cancelled, "prenotazione annullata", "prenotazioni annullate")}</b>
            {result.refunded_cents > 0 && ` · ${money(result.refunded_cents)} di caparre rimborsate`}
          </p>
          {result.failed.length > 0 && (
            <div role="alert" className="rounded-lg bg-ember/15 px-4 py-3">
              <p className="font-semibold">{plural(result.failed.length, "prenotazione non annullata", "prenotazioni non annullate")}: riprova tra poco</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-cream/80">
                {result.failed.map((f, i) => (
                  <li key={i}>
                    {f.name}: {f.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {result.notify.length > 0 && (
            <div>
              <p className="font-semibold">Avvisa questi clienti</p>
              <p className="text-sm text-cream/55">Il messaggio di annullamento non è partito da solo: è già scritto, tocca e invia.</p>
              <ul className="mt-2 divide-y divide-white/[0.07]">
                {result.notify.map((b) => (
                  <li key={b.id} className="flex min-h-12 items-center gap-3 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{b.name}</span>
                      <span className="block text-sm text-cream/55">
                        ore {b.time} · {plural(b.people, "persona", "persone")}
                      </span>
                    </span>
                    <a href={whatsappHref(b.phone, whatsappText("cancelled", b, settings))} target="_blank" rel="noopener" className="btn btn-line min-h-11 shrink-0 px-4 text-xs">
                      <IconWhatsapp className="h-4 w-4" /> Invia
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-sm text-cream/60">
            L&apos;evento non è stato toccato: se la serata non si fa più, toglila dalle serate dell&apos;evento o spegni l&apos;evento, così nessuno può prenotarla di nuovo.
          </p>
        </div>
      </Modal>
    );

  const refund = ev ? ev.deposit_cents : 0;
  return (
    <Modal
      open={open}
      onClose={close}
      title="Annulla la serata"
      footer={
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={close} className="btn btn-line min-h-12 px-5 text-xs">
            Indietro
          </button>
          <button type="button" onClick={go} disabled={!ev || !sure || busy} className="btn min-h-12 bg-ember px-3 text-xs text-ink disabled:opacity-40">
            {busy ? "Annullo…" : refund > 0 ? `Annulla e rimborsa ${money(refund)}` : "Annulla la serata"}
          </button>
        </div>
      }
    >
      <div className="space-y-5 text-[0.95rem]">
        <p className="text-cream/80">
          Il ristorante annulla <b>{title}</b> in una serata: tutte le prenotazioni di quella serata vengono annullate e ogni caparra pagata viene rimborsata per intero.
        </p>

        {evenings.length > 1 && (
          <fieldset>
            <legend className="text-sm font-semibold text-cream/85">Quale serata?</legend>
            <div role="radiogroup" className="mt-2 grid gap-2">
              {evenings.map((x) => {
                const on = x.date === date;
                return (
                  <button
                    key={x.date}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setDate(x.date);
                      setSure(false);
                    }}
                    className={`flex min-h-12 flex-col items-start justify-center rounded-xl border px-4 py-2 text-left transition-colors ${
                      on ? "border-ember/70 bg-ember/15" : "border-white/10 bg-white/[0.04] hover:border-white/25"
                    }`}
                  >
                    <span className="font-semibold">{evening(x.date)}</span>
                    <span className="text-sm text-cream/60">
                      {plural(x.bookings, "prenotazione", "prenotazioni")} · {plural(x.covers, "coperto", "coperti")}
                      {x.deposit_cents > 0 && ` · caparre ${money(x.deposit_cents)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {ev && (
          <div className="rounded-lg border border-ember/50 bg-ember/[0.08] px-4 py-3">
            <p className="font-semibold">{evening(ev.date)}</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-cream/85">
              <li>
                {plural(ev.bookings, "prenotazione annullata", "prenotazioni annullate")} ({plural(ev.covers, "coperto", "coperti")})
              </li>
              {ev.paid > 0 && (
                <li>
                  <b>{money(ev.deposit_cents)}</b> rimborsati a {plural(ev.paid, "cliente", "clienti")}, sulla carta con cui hanno pagato
                </li>
              )}
              {ev.paying > 0 && <li>{plural(ev.paying, "cliente che sta pagando viene fermato", "clienti che stanno pagando vengono fermati")}</li>}
              <li>{waAuto ? "I clienti ricevono il messaggio di annullamento su WhatsApp" : "Dopo ti diamo i messaggi di annullamento già scritti da inviare su WhatsApp"}</li>
            </ul>
            <p className="mt-2 text-sm font-semibold text-ember">Non si può tornare indietro: i rimborsi partono subito.</p>
          </div>
        )}

        {ev && (
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-ember" />
            <span>Ho capito: annullo la serata{ev.paid > 0 ? " e rimborso tutte le caparre" : ""}.</span>
          </label>
        )}
      </div>
    </Modal>
  );
}
