"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { SERVICE_NAME } from "@/lib/event";
import { euro } from "@/lib/site";
import { capitalize, formatDateLong } from "@/lib/time";
import type { EventService } from "@/lib/types";
import { IconCalendar, IconClock, IconSparkle } from "../Icons";

/* Pieces of the booking wizard that talk about events: the card of the event being booked,
   the "only the event menu tonight" panel, the invitation on days with a non-exclusive event. */

/** The part of an event these pieces need (an EventSettings or an EventNote both fit). */
export type EventInfo = { id: string; slug: string; title: string; price: number; service: EventService };

const priceLine = (price: number) => (price > 0 ? `${euro(price)} € a persona` : "");

/** "questa sera" / "questo pranzo" / "questa giornata", from the service of the event. */
const when = (service: EventService) => (service === "dinner" ? "questa sera" : service === "lunch" ? "questo pranzo" : "questa giornata");

/** At the top of the wizard when booking an event: what is being booked and when. */
export function EventSummaryCard({ event, dates, date, onLeave }: { event: EventInfo; dates: string[]; date: string | null; onLeave?: () => void }) {
  const evening = date ? capitalize(formatDateLong(date)) : dates.length > 1 ? `${dates.length} serate a scelta` : "";
  return (
    <div className="border-b border-gold-deep/40 bg-paper px-5 py-4 sm:px-7">
      <p className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-gold-deep">
        <IconSparkle className="h-4 w-4" /> Prenotazione per l&apos;evento
      </p>
      <h2 className="mt-1.5 break-words text-[1.35rem] font-semibold leading-tight">{event.title || "Evento"}</h2>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.95rem] text-ink/75">
        {evening && (
          <span className="inline-flex items-center gap-1.5">
            <IconCalendar className="h-4 w-4 shrink-0" /> {evening}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <IconClock className="h-4 w-4 shrink-0" /> {SERVICE_NAME[event.service]}
        </span>
        {event.price > 0 && <span className="font-semibold text-ink">{priceLine(event.price)}</span>}
      </p>
      {onLeave && (
        <button type="button" onClick={onLeave} className="mt-1 inline-flex min-h-11 items-center text-ink/65 underline underline-offset-4">
          Preferisco un tavolo normale
        </button>
      )}
    </div>
  );
}

/**
 * A day or service where only the event menu can be booked. Shown under the calendar when the day
 * is tapped (and in place of the times); a short entrance animation, none with reduced motion.
 * `free`: services of the day still open to normal tables (e.g. lunch), with a button to book them.
 */
export function OnlyEventPanel({
  date,
  events,
  free,
  onBook,
  onNormal,
}: {
  date: string;
  events: EventInfo[];
  free: string[];
  onBook: (e: EventInfo) => void;
  onNormal: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={date}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="mt-5 space-y-3"
      role="region"
      aria-label={`Evento del ${formatDateLong(date)}`}
    >
      {events.map((e) => (
        <div key={e.id} className="border-l-2 border-gold-deep bg-paper px-4 py-4">
          <p className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-gold-deep">
            <IconSparkle className="h-4 w-4" /> Evento · {SERVICE_NAME[e.service]}
          </p>
          <p className="mt-1.5 break-words text-[1.1rem] font-semibold leading-snug">
            Per {when(e.service)} è disponibile solo il menù «{e.title || "evento"}»
          </p>
          {e.price > 0 && <p className="mt-0.5 text-ink/70">{priceLine(e.price)}</p>}
          <div className="mt-4 grid gap-2.5 min-[420px]:grid-cols-2">
            <Link href={`/eventi/${e.slug}`} className="btn btn-line min-h-12 w-full px-3 text-ink">
              Vedi evento del giorno
            </Link>
            <button type="button" onClick={() => onBook(e)} className="btn btn-dark min-h-12 w-full px-3">
              Prenota il menù
            </button>
          </div>
        </div>
      ))}
      {free.length > 0 && (
        <div className="border border-ink/15 bg-white px-4 py-4">
          <p className="text-ink/75">
            {free.length === 1 ? (free[0] === "Pranzo" ? "A pranzo" : "A cena") : "Negli altri servizi"} il tavolo si prenota come sempre.
          </p>
          <button type="button" onClick={onNormal} className="btn btn-dark mt-3 min-h-12 w-full">
            Scegli l&apos;orario{free.length === 1 ? ` del ${free[0].toLowerCase()}` : ""}
          </button>
        </div>
      )}
    </motion.div>
  );
}

/** A day with an event that does not exclude normal tables: an invitation, never a block. */
export function EventInvite({ events, onBook }: { events: EventInfo[]; onBook: (e: EventInfo) => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mt-5 space-y-3">
      {events.map((e) => (
        <div key={e.id} className="flex gap-3 border-l-2 border-gold-deep bg-paper px-4 py-3.5">
          <IconSparkle className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              Quella sera c&apos;è «{e.title || "evento"}»: vuoi prenotare il menù?
            </p>
            {e.price > 0 && <p className="mt-0.5 text-ink/70">{priceLine(e.price)}</p>}
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              <button type="button" onClick={() => onBook(e)} className="min-h-11 font-semibold underline underline-offset-4">
                Prenota il menù
              </button>
              <Link href={`/eventi/${e.slug}`} className="inline-flex min-h-11 items-center text-ink/70 underline underline-offset-4">
                Vedi evento
              </Link>
            </div>
          </div>
        </div>
      ))}
    </motion.div>
  );
}

/** The event of the link does not exist or is off ("missing"), is over ("ended") or not yet open to bookings ("early"): say it and offer a normal table. */
export function EventGone({ kind }: { kind: "missing" | "nodates" | "ended" | "early" }) {
  const text = {
    missing: ["Questo evento non è disponibile", "Il link non porta a nessun evento attivo."],
    nodates: ["Prenotazioni online non ancora attive", "Per questo evento le serate non sono ancora state fissate: chiamaci per prenotare."],
    ended: ["Questo evento è concluso", "Tutte le serate sono passate: non si può più prenotare."],
    early: ["Prenotazioni non ancora aperte", "Le prenotazioni per questo evento non sono ancora aperte: riprova più avanti."],
  }[kind];
  return (
    <div className="border border-ink/15 bg-white p-6 text-center sm:p-8" role="status">
      <p className="text-xl font-semibold">{text[0]}</p>
      <p className="mt-2 text-ink/60">{text[1]} Nel frattempo puoi prenotare un tavolo normale.</p>
      <Link href="/prenota" className="btn btn-dark mt-6 min-h-12 w-full">
        Prenota un tavolo
      </Link>
    </div>
  );
}
