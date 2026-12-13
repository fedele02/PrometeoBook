"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Availability, EventNote } from "@/app/(site)/prenota/actions";
import { telHref } from "@/lib/site";
import { percentLabel } from "@/lib/promotions";
import { IconMinus, IconPhone, IconPlus, IconTag } from "../Icons";

/* Building blocks shared by the booking wizard and the guest's own booking page. */

export function Title({ children }: { children: React.ReactNode }) {
  return <h2 className="text-[1.6rem] font-semibold leading-tight">{children}</h2>;
}

export function Choice({
  children,
  selected,
  disabled,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`flex items-center justify-center gap-0.5 border font-semibold transition active:scale-[0.97] ${
        selected ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white text-ink hover:border-ink"
      } disabled:pointer-events-none disabled:bg-paper disabled:text-ink/30 ${className}`}
    >
      {children}
    </button>
  );
}

export function MorePeople({ max, value, onPick }: { max: number; value: number | null; onPick: (n: number) => void }) {
  const [n, setN] = useState(value && value > 8 ? value : 9);
  const clamp = (v: number) => Math.min(max, Math.max(9, v));
  const active = value !== null && value > 8;
  return (
    // label on its own line: the controls always fit, down to 320 px phones
    <div className={`mt-3 border p-2.5 ${active ? "border-ink bg-paper" : "border-ink/15"}`}>
      <p className="px-1.5 pb-2 font-semibold">{active ? `Più persone · ${value} selezionate` : "Più persone"}</p>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setN(clamp(n - 1))} aria-label="Meno" className="grid h-12 w-12 shrink-0 place-items-center border border-ink/15">
          <IconMinus className="h-5 w-5" />
        </button>
        {/* typed or stepped: groups can be as large as a whole service */}
        <input
          type="number"
          inputMode="numeric"
          min={9}
          max={max}
          value={n}
          onChange={(e) => setN(Number(e.target.value) || 9)}
          onBlur={() => setN(clamp(n))}
          aria-label="Numero di persone"
          className="h-12 w-12 min-w-0 border-0 bg-transparent p-0 text-center text-2xl font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button type="button" onClick={() => setN(clamp(n + 1))} aria-label="Più" className="grid h-12 w-12 shrink-0 place-items-center border border-ink/15">
          <IconPlus className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => onPick(clamp(n))} className="btn btn-dark ml-auto min-h-12 shrink-0 px-5">
          Ok
        </button>
      </div>
    </div>
  );
}

export function Slots({
  avail,
  loading,
  time,
  onPick,
  onChangeDay,
  phone,
  hidePromo,
  onBookEvent,
}: {
  avail: Availability | null;
  loading: boolean;
  time: string | null;
  onPick: (t: string) => void;
  onChangeDay: () => void;
  phone: string;
  /** birthday link: promotions don't apply, so no discount badges */
  hidePromo?: boolean;
  /** "Prenota il menù" on a service reserved to an event; without it the note has no button (guest's own page) */
  onBookEvent?: (e: EventNote) => void;
}) {
  if (loading || !avail)
    return (
      <div className="mt-6 grid grid-cols-3 gap-2.5" aria-busy>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="h-14 animate-pulse bg-paper" />
        ))}
      </div>
    );

  const allFull = !avail.closed && avail.services.every((s) => s.full);
  // the seats of the event are the reason: say so ("Evento al completo"), not "al completo per questo giorno"
  const eventFull = !avail.closed && avail.services.some((s) => s.eventFull);
  if (avail.closed || allFull)
    return (
      <div className="mt-6 border border-ink/15 bg-paper p-5">
        <p className="text-lg font-semibold">{avail.closed ? avail.reason : eventFull ? "Evento al completo." : "Siamo spiacenti, siamo al completo per questo giorno."}</p>
        <p className="mt-1 text-ink/60">Prova con un altro giorno{phone ? " oppure chiamaci" : ""}.</p>
        <button type="button" onClick={onChangeDay} className="btn btn-dark mt-5 w-full">
          Scegli un altro giorno
        </button>
        {phone && (
          <a href={telHref(phone)} className="btn btn-line mt-3 w-full">
            <IconPhone className="h-5 w-5" /> Chiama
          </a>
        )}
      </div>
    );

  return (
    <div className="mt-5 space-y-6">
      {avail.services.map((svc) => (
        <div key={svc.label}>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ink/55">{svc.label}</p>
          {svc.events?.some((e) => e.only) ? (
            // normal tables are not taken in this service: only the event menu
            <div className="mt-2.5 space-y-2.5">
              {svc.events
                .filter((e) => e.only)
                .map((e) => (
                  <div key={e.id} className="border-l-2 border-gold-deep bg-paper px-4 py-3">
                    <p className="font-semibold">
                      Per {svc.label === "Pranzo" ? "questo pranzo" : "questa sera"} è disponibile solo il menù «{e.title || "evento"}»
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                      {onBookEvent && (
                        <button type="button" onClick={() => onBookEvent(e)} className="min-h-11 font-semibold underline underline-offset-4">
                          Prenota il menù
                        </button>
                      )}
                      <Link href={`/eventi/${e.slug}`} className="inline-flex min-h-11 items-center text-ink/70 underline underline-offset-4">
                        Vedi evento del giorno
                      </Link>
                    </div>
                  </div>
                ))}
            </div>
          ) : svc.full ? (
            // seats are counted per service: when it's full, every time of it is
            <p className="mt-2.5 border border-ink/15 bg-paper px-4 py-3 text-ink/70">
              {svc.eventFull ? "Evento al completo" : `Siamo spiacenti, siamo al completo per ${svc.label === "Pranzo" ? "il pranzo" : "la cena"}`}.
            </p>
          ) : (
            <div className="mt-2.5 grid grid-cols-3 gap-2.5">
              {svc.slots.map((s) => (
                <Choice key={s.time} disabled={!s.free} selected={time === s.time} onClick={() => onPick(s.time)} className="h-14 flex-col text-lg leading-tight">
                  {s.time}
                  {s.promo > 0 && !hidePromo && <PromoBadge percent={s.promo} inverted={time === s.time} />}
                </Choice>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** "−20%" on a time or a calendar day. `inverted`: on a selected (dark) choice. */
export function PromoBadge({ percent, inverted }: { percent: number; inverted?: boolean }) {
  return (
    <span className={`mt-0.5 px-1 text-[0.75rem] font-bold leading-none tracking-normal ${inverted ? "text-gold-light" : "text-ok-deep"}`}>
      <span className="sr-only">sconto </span>
      {percentLabel(percent)}
    </span>
  );
}

/**
 * The discount, before the guest books: name, hours and conditions written by the
 * restaurant. Callout of the design system (left rule, bold title).
 */
export function PromoNote({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="mt-5 flex gap-3 border-l-2 border-ok-deep bg-paper px-4 py-3.5">
      <IconTag className="mt-0.5 h-5 w-5 shrink-0 text-ok-deep" />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        {lines.filter(Boolean).map((l) => (
          <p key={l} className="mt-0.5 text-ink/75">
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: boolean; children: React.ReactNode }) {
  return (
    <label className={`mt-5 block ${error ? "[&_.input]:border-ember" : ""}`}>
      <span className="font-semibold">{label}</span>
      {hint && <span className="block text-sm text-ink/55">{hint}</span>}
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

export function ErrorBox({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  // make sure the message is seen, even if it appears below the fold
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [children]);
  return (
    <p ref={ref} role="alert" className="mt-5 border-l-4 border-ember bg-ember/10 px-4 py-3 text-ink">
      {children}
    </p>
  );
}
