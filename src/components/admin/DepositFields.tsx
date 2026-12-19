"use client";

import { depositAmounts, money, refundUntil } from "@/lib/deposit";
import { formatDateLong } from "@/lib/time";
import type { EventSettings } from "@/lib/types";
import { FieldLabel, smallInput } from "./ui";

const EXAMPLE_GUESTS = 2;

/**
 * Event form → the caparra paid online to book: percentage of the menu and refund deadline,
 * with a worked example on the event's own price and evening, so the staff sees what the guest pays.
 */
export function DepositFields({ e, up, stripe, today }: { e: EventSettings; up: (patch: Partial<EventSettings>) => void; stripe: boolean; today: string }) {
  const on = e.deposit_percent > 0;
  const a = depositAmounts(e, EXAMPLE_GUESTS);
  // the first evening still to come (or the first one at all) makes the refund date concrete
  const evening = e.dates.find((d) => d >= today) ?? e.dates[0];
  const days = Math.max(1, e.refund_days || 1);

  const int = (v: string, max: number) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));

  return (
    <div>
      <h3 className="text-sm font-semibold text-cream/85">Caparra online</h3>
      <p className="mb-3 mt-1 text-sm text-cream/55">
        Per prenotare il cliente paga online una parte del menù; il resto lo paga in sala. Con 0 non si paga nulla: si prenota come un tavolo normale.
      </p>

      {/* bottoms aligned: the two hints can take a different number of lines */}
      <div className="grid grid-cols-2 items-end gap-3">
        <FieldLabel label="Caparra, % del menù" hint="0 = nessuna caparra">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            step={1}
            value={e.deposit_percent || ""}
            placeholder="0"
            onChange={(ev) => up({ deposit_percent: int(ev.target.value, 100) })}
            className={smallInput}
          />
        </FieldLabel>
        <FieldLabel label="Rimborso se disdicono" hint="giorni prima della serata">
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={60}
            step={1}
            value={e.refund_days || ""}
            disabled={!on}
            onChange={(ev) => up({ refund_days: int(ev.target.value, 60) })}
            className={`${smallInput} disabled:opacity-40`}
          />
        </FieldLabel>
      </div>

      {on && e.price <= 0 && (
        <p role="alert" className="mt-3 rounded-md bg-ember/15 px-4 py-3 text-sm">
          Inserisci il prezzo a persona: la caparra si calcola sul prezzo del menù.
        </p>
      )}

      {on && e.price > 0 && (
        <p className="mt-3 rounded-md bg-gold/10 px-4 py-3 text-sm text-cream/85">
          <b className="text-gold-light">Esempio:</b> {EXAMPLE_GUESTS} persone × {money(a.price_cents)} = {money(a.total_cents)} → caparra <b>{money(a.deposit_cents)}</b> online,{" "}
          {money(a.rest_cents)} da pagare in sala.{" "}
          {evening
            ? `Per la serata di ${formatDateLong(evening)}, rimborso se disdicono entro ${formatDateLong(refundUntil(e, evening))} (ore 23:59).`
            : `Rimborso se disdicono entro ${days === 1 ? "il giorno prima" : `${days} giorni prima`} della serata (ore 23:59).`}{" "}
          Dopo, o se non si presentano, la caparra resta al ristorante.
        </p>
      )}

      {on && !stripe && (
        <p role="alert" className="mt-3 rounded-md bg-ember/15 px-4 py-3 text-sm">
          <b>Pagamenti online non ancora attivi.</b> Con la caparra l&apos;evento non si può prenotare dal sito: i clienti vedono “chiamaci per prenotare”. Metti 0 per farlo prenotare
          senza caparra.
        </p>
      )}

      {on && <p className="mt-2 text-xs text-cream/50">Cambiare la caparra vale per le nuove prenotazioni: chi ha già pagato mantiene le sue condizioni.</p>}
    </div>
  );
}
