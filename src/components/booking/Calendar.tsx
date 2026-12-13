"use client";

import { useState } from "react";
import { eventsOnDate } from "@/lib/event";
import { addDays, dayState, formatMonthYear, weekdayOf } from "@/lib/time";
import { bestPercentOn } from "@/lib/promotions";
import type { Settings } from "@/lib/types";
import { IconChevron } from "../Icons";
import { PromoBadge } from "./parts";

const WD = ["L", "M", "M", "G", "V", "S", "D"];
const WD_FULL = ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"];

const monthStart = (d: string) => `${d.slice(0, 7)}-01`;
function shiftMonth(first: string, n: number) {
  const [y, m] = first.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10);
}

/**
 * Month grid with large cells. Closed and out-of-range days are disabled; days with a promotion show its discount;
 * days with an event have a gold border, a dot and the word "Evento" (never only a colour), explained under the grid.
 */
export function Calendar({
  settings,
  today,
  value,
  onPick,
  only,
}: {
  settings: Settings;
  today: string;
  value: string | null;
  onPick: (d: string) => void;
  /** only these days can be picked (birthday link); promotions don't apply to them */
  only?: string[] | null;
}) {
  const last = addDays(today, settings.booking.daysAhead);
  const [month, setMonth] = useState(monthStart(value ?? today));
  const canPrev = month > monthStart(today);
  const canNext = shiftMonth(month, 1) <= last;

  const lead = (weekdayOf(month) + 6) % 7; // Monday first
  const days: (string | null)[] = Array(lead).fill(null);
  for (let d = month; d.slice(0, 7) === month.slice(0, 7); d = addDays(d, 1)) days.push(d);
  const bookable = (d: string) => d >= today && d <= last && !dayState(settings, d).closed && (!only || only.includes(d));
  // the note under the calendar explains the badge only when the month shows one
  const anyPromo = !only && days.some((d) => d && bookable(d) && bestPercentOn(settings, d) > 0);
  // events of the shown month (with at least one bookable evening), for the line under the grid
  const monthEvents = settings.events
    .filter((e) => e.enabled)
    .map((e) => ({ e, days: e.dates.filter((d) => d.slice(0, 7) === month.slice(0, 7) && bookable(d)) }))
    .filter((x) => x.days.length > 0);

  return (
    <div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, -1))}
          disabled={!canPrev}
          aria-label="Mese precedente"
          className="grid h-12 w-12 place-items-center border border-ink/15 bg-white disabled:opacity-25"
        >
          <IconChevron dir="left" className="h-5 w-5" />
        </button>
        <p className="text-lg font-semibold capitalize" aria-live="polite">
          {formatMonthYear(month)}
        </p>
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, 1))}
          disabled={!canNext}
          aria-label="Mese successivo"
          className="grid h-12 w-12 place-items-center border border-ink/15 bg-white disabled:opacity-25"
        >
          <IconChevron className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {WD.map((w, i) => (
          <abbr key={i} title={WD_FULL[i]} className="pb-1 text-sm font-semibold text-ink/50 no-underline">
            {w}
          </abbr>
        ))}
        {days.map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const out = d < today || d > last || (!!only && !only.includes(d));
          const closed = !out && dayState(settings, d).closed;
          const disabled = out || closed;
          const selected = d === value;
          const promo = disabled || only ? 0 : bestPercentOn(settings, d);
          const evs = disabled || only ? [] : eventsOnDate(settings.events, d);
          const onlyMenu = evs.some((e) => e.only_event);
          return (
            <button
              type="button"
              key={d}
              disabled={disabled}
              onClick={() => onPick(d)}
              aria-pressed={selected}
              aria-label={`${Number(d.slice(8))}${closed ? ", chiuso" : ""}${promo ? `, sconto ${promo}%` : ""}${evs.length ? `, evento ${evs.map((e) => e.title).join(" e ")}${onlyMenu ? ", solo menù" : ""}` : ""}`}
              className={`relative flex aspect-square min-h-11 flex-col items-center justify-center text-lg font-semibold leading-none transition ${
                selected
                  ? "bg-ink text-cream"
                  : disabled
                    ? "text-ink/25 line-through decoration-ink/20"
                    : evs.length
                      ? "border-2 border-gold-deep bg-white text-ink hover:bg-paper"
                      : "border border-ink/15 bg-white text-ink hover:border-ink"
              } ${d === today && !selected && !disabled ? "border-ink" : ""}`}
            >
              {Number(d.slice(8))}
              {promo > 0 && <PromoBadge percent={promo} inverted={selected} />}
              {evs.length > 0 && (
                <>
                  <span className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${selected ? "bg-gold-light" : "bg-gold-deep"}`} aria-hidden />
                  <span className={`mt-0.5 text-[0.58rem] font-bold leading-none tracking-normal ${selected ? "text-gold-light" : "text-gold-deep"}`} aria-hidden>
                    Evento
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-ink/60">
        I giorni barrati non sono prenotabili.
        {anyPromo && " I giorni con lo sconto in verde hanno una promozione, a volte solo in alcuni orari."}
      </p>
      {monthEvents.length > 0 && (
        <ul className="mt-2 space-y-1 text-sm text-ink/70">
          {monthEvents.map(({ e, days: ds }) => (
            <li key={e.id} className="flex items-start gap-2">
              <span className="mt-[0.4rem] h-2 w-2 shrink-0 rounded-full bg-gold-deep" aria-hidden />
              <span className="min-w-0 break-words">
                Evento «{e.title || "evento"}»: {ds.map((d) => Number(d.slice(8))).join(", ")}
                {e.only_event ? " · solo menù" : ""}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
