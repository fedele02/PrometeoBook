"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveEventsAction } from "@/app/gestore-prometeo-2026/actions";
import { blankEvent, eventPeriodLabel, eventSlug, eventState, eventWarnings, SERVICE_NAME, uniqueSlug } from "@/lib/event";
import { ADMIN_PATH } from "@/lib/pwa";
import { addDays, capitalize, formatDateLong } from "@/lib/time";
import type { EventService, EventSettings, Settings } from "@/lib/types";
import { IconChevron, IconEdit, IconImage, IconPlus, IconTrash } from "../Icons";
import { money, needsDeposit } from "@/lib/deposit";
import { DepositFields } from "./DepositFields";
import { EventCancel, type EveningStats } from "./EventCancel";
import { ImagePicker, POSTER_SIDE } from "./ImagePicker";
import { Card, FieldLabel, PageTitle, Toggle, iconBtn, smallInput, useToast } from "./ui";

const MAX_EVENTS = 20;

const STATE = {
  live: { label: "In corso", cls: "bg-ok/15 text-ok" },
  next: { label: "Programmato", cls: "bg-gold/15 text-gold-light" },
  past: { label: "Concluso", cls: "bg-white/[0.06] text-cream/55" },
  empty: { label: "Incompleto", cls: "bg-ember/15 text-ember" },
  off: { label: "Spento", cls: "bg-white/[0.06] text-cream/55" },
} as const;

const SERVICES: { value: EventService; label: string; hint: string }[] = [
  { value: "lunch", label: "Pranzo", hint: "Solo a pranzo" },
  { value: "dinner", label: "Cena", hint: "Solo a cena" },
  { value: "both", label: "Pranzo e cena", hint: "Entrambi i servizi" },
];

const newId = () => `evento-${crypto.randomUUID().slice(0, 8)}`;

/** Gestione → Eventi: the list of events and the form of each (poster, evenings, service, menu). */
export function EventManager({
  initial,
  settings,
  today,
  stripe,
  waAuto,
  stats,
}: {
  initial: EventSettings[];
  settings: Settings;
  today: string;
  /** Stripe configured: events with a caparra can be booked online */
  stripe: boolean;
  /** WhatsApp messages go out on their own */
  waAuto: boolean;
  /** each event's bookings, evening by evening */
  stats: Record<string, EveningStats[]>;
}) {
  const router = useRouter();
  const toast = useToast();
  const [events, setEvents] = useState(initial);
  // the event being edited (a copy) and whether it is a new one, not in the list yet
  const [editing, setEditing] = useState<EventSettings | null>(null);
  const [busy, start] = useTransition();

  const persist = (next: EventSettings[], done: string, after?: () => void) =>
    start(async () => {
      const res = await saveEventsAction(next);
      if (!res.ok) return toast(res.error, "error");
      setEvents(next);
      after?.();
      toast(done);
      router.refresh();
    });

  const exists = (id: string) => events.some((x) => x.id === id);
  const create = () => setEditing(blankEvent(newId(), uniqueSlug("evento", events.map((x) => x.slug))));
  const save = (e: EventSettings) => {
    const next = exists(e.id) ? events.map((x) => (x.id === e.id ? e : x)) : [...events, e];
    persist(next, e.enabled ? "Evento salvato e pubblicato" : "Salvato (evento spento)", () => setEditing(null));
  };
  // same poster and texts, new id and page address, switched off and without evenings
  const duplicate = (e: EventSettings) => {
    const slug = uniqueSlug(e.slug, events.map((x) => x.slug));
    const copy: EventSettings = { ...e, id: newId(), slug, enabled: false, dates: [], title: e.title ? `${e.title} (copia)` : "" };
    const i = events.findIndex((x) => x.id === e.id);
    persist([...events.slice(0, i + 1), copy, ...events.slice(i + 1)], "Evento duplicato: scegli le nuove serate e accendilo");
  };
  const remove = (id: string) => persist(events.filter((x) => x.id !== id), "Evento eliminato");
  const move = (id: string, by: -1 | 1) => {
    const i = events.findIndex((x) => x.id === id);
    const j = i + by;
    if (j < 0 || j >= events.length) return;
    const next = [...events];
    [next[i], next[j]] = [next[j], next[i]];
    persist(next, "Ordine salvato");
  };
  const toggle = (e: EventSettings, enabled: boolean) => persist(events.map((x) => (x.id === e.id ? { ...x, enabled } : x)), enabled ? "Evento acceso" : "Evento spento");

  return (
    <div className="pb-12">
      <Link href={`${ADMIN_PATH}/locale`} className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-cream/60 hover:text-cream">
        <IconChevron dir="left" className="h-4 w-4" /> Locale e orari
      </Link>
      <PageTitle title="Eventi" subtitle="Menù speciali e serate: locandina, giorni in cui si vede, serate e servizio.">
        {!editing && events.length < MAX_EVENTS && (
          <button type="button" onClick={create} className="btn btn-gold min-h-12 px-5 text-xs">
            <IconPlus className="h-4 w-4" /> Nuovo
          </button>
        )}
      </PageTitle>

      <div className="space-y-4">
        {editing && !exists(editing.id) && (
          <Editor value={editing} onChange={setEditing} onCancel={() => setEditing(null)} onSave={save} busy={busy} today={today} settings={settings} events={events} stripe={stripe} />
        )}

        {events.length === 0 && !editing && (
          <Card>
            <p className="text-cream/70">Nessun evento.</p>
            <p className="mt-1 text-sm text-cream/50">Con “Nuovo” aggiungi una locandina, le serate e il servizio (pranzo, cena o entrambi).</p>
          </Card>
        )}

        <ul className="space-y-3">
          {events.map((e, i) =>
            editing?.id === e.id ? (
              <li key={e.id}>
                <Editor value={editing} onChange={setEditing} onCancel={() => setEditing(null)} onSave={save} busy={busy} today={today} settings={settings} events={events} stripe={stripe} />
              </li>
            ) : (
              <EventItem
                key={e.id}
                e={e}
                today={today}
                stripe={stripe}
                waAuto={waAuto}
                settings={settings}
                evenings={stats[e.id] ?? []}
                busy={busy}
                first={i === 0}
                last={i === events.length - 1}
                canDuplicate={events.length < MAX_EVENTS}
                onEdit={() => setEditing({ ...e, dates: [...e.dates] })}
                onToggle={(v) => toggle(e, v)}
                onDuplicate={() => duplicate(e)}
                onMove={(by) => move(e.id, by)}
                onRemove={() => remove(e.id)}
              />
            ),
          )}
        </ul>
      </div>
    </div>
  );
}

/* ---------- list ---------- */

function EventItem({
  e,
  today,
  stripe,
  waAuto,
  settings,
  evenings,
  busy,
  first,
  last,
  canDuplicate,
  onEdit,
  onToggle,
  onDuplicate,
  onMove,
  onRemove,
}: {
  e: EventSettings;
  today: string;
  stripe: boolean;
  waAuto: boolean;
  settings: Settings;
  evenings: EveningStats[];
  busy: boolean;
  first: boolean;
  last: boolean;
  canDuplicate: boolean;
  onEdit: () => void;
  onToggle: (v: boolean) => void;
  onDuplicate: () => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const st = STATE[eventState(e, today)];
  const title = e.title || "Evento senza titolo";
  const deposit = needsDeposit(e);
  // evenings still to come with someone booked: the restaurant can call them off
  const cancellable = evenings.filter((x) => x.date >= today && x.bookings + x.paying > 0);
  return (
    <li className="rounded-lg border border-white/[0.07] bg-ink-2 p-4 md:p-5">
      <div className="flex items-start gap-4">
        <span className="relative grid h-20 w-14 shrink-0 place-items-center overflow-hidden rounded-md bg-white/[0.05] text-cream/40">
          {e.image_url ? <Image src={e.image_url} alt="" fill sizes="56px" className="object-cover" /> : <IconImage className="h-6 w-6" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-semibold leading-snug">{title}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
            {e.only_event && <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold-light">Solo menu evento</span>}
          </p>
          <p className="mt-1 text-sm text-cream/75">
            {SERVICE_NAME[e.service]}
            {e.price > 0 && ` · ${e.price.toLocaleString("it-IT")} € a persona`}
            {deposit && ` · caparra ${e.deposit_percent}%`}
          </p>
          {deposit && !stripe && e.enabled && <p className="text-sm font-semibold text-ember">Non prenotabile dal sito: pagamenti online non attivi</p>}
          <p className="text-sm text-cream/60">
            {e.dates.length ? e.dates.map((d) => capitalize(formatDateLong(d))).join(" · ") : "Nessuna serata scelta"}
          </p>
          {e.from && e.to && <p className="text-xs text-cream/45">Si vede sul sito {eventPeriodLabel(e)}</p>}
        </div>
        <Toggle checked={e.enabled} onChange={onToggle} disabled={busy} />
      </div>
      <EventBookings evenings={evenings} deposit={deposit} />
      {cancellable.length > 0 && (
        <>
          <button type="button" onClick={() => setCancelling(true)} className="mt-3 min-h-11 text-left text-sm font-semibold text-ember underline underline-offset-4">
            {cancellable.some((x) => x.paid > 0) ? "Annulla la serata e rimborsa tutte le caparre" : "Annulla la serata"}
          </button>
          {cancelling && (
            <EventCancel open onClose={() => setCancelling(false)} eventId={e.id} title={title} evenings={cancellable} settings={settings} waAuto={waAuto} />
          )}
        </>
      )}
      {asking ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
          <span className="flex-1 text-sm">Eliminare l&apos;evento? Le prenotazioni già fatte restano.</span>
          <button type="button" onClick={() => setAsking(false)} className="btn btn-line min-h-11 px-4 text-xs">
            No
          </button>
          <button type="button" onClick={onRemove} disabled={busy} className="btn min-h-11 bg-ember px-4 text-xs text-ink disabled:opacity-60">
            Sì, elimina
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
          <button type="button" onClick={onEdit} className="btn btn-line min-h-11 flex-1 px-4 text-xs">
            <IconEdit className="h-4 w-4" /> Modifica
          </button>
          <button type="button" onClick={onDuplicate} disabled={busy || !canDuplicate} className="btn btn-line min-h-11 px-4 text-xs disabled:opacity-40">
            Duplica
          </button>
          <button type="button" onClick={() => onMove(-1)} disabled={busy || first} className={iconBtn + " !h-11 !w-11"} aria-label={`Sposta su ${title}`}>
            <IconChevron dir="up" className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={busy || last} className={iconBtn + " !h-11 !w-11"} aria-label={`Sposta giù ${title}`}>
            <IconChevron dir="down" className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setAsking(true)} className={iconBtn + " !h-11 !w-11"} aria-label={`Elimina ${title}`}>
            <IconTrash className="h-4 w-4" />
          </button>
        </div>
      )}
    </li>
  );
}

/**
 * The event's bookings at a glance: totals (with the money of the caparre) and, with several
 * evenings, one line per evening. Only real bookings: the ones being paid are counted apart.
 */
function EventBookings({ evenings, deposit }: { evenings: EveningStats[]; deposit: boolean }) {
  const booked = evenings.filter((x) => x.bookings + x.paying > 0);
  const sum = (k: "bookings" | "covers" | "paid" | "deposit_cents" | "rest_cents" | "paying") => booked.reduce((n, x) => n + x[k], 0);
  const withMoney = deposit || sum("paid") > 0;
  const tiles = [
    withMoney ? { label: "Pagate", value: String(sum("paid")) } : { label: "Prenotazioni", value: String(sum("bookings")) },
    { label: "Coperti", value: String(sum("covers")) },
    ...(withMoney
      ? [
          { label: "Caparre incassate", value: money(sum("deposit_cents")) },
          { label: "Resto dei menù", value: money(sum("rest_cents")) },
        ]
      : []),
  ];
  const paying = sum("paying");

  return (
    <div className="mt-3 border-t border-white/[0.06] pt-3">
      <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-gold">Prenotazioni</p>
      {booked.length === 0 ? (
        <p className="mt-1 text-sm text-cream/55">Ancora nessuna prenotazione.</p>
      ) : (
        <>
          <dl className={`mt-2 grid gap-2 ${tiles.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2"}`}>
            {tiles.map((t) => (
              <div key={t.label} className="rounded-md bg-white/[0.04] px-3 py-2">
                <dt className="text-xs text-cream/55">{t.label}</dt>
                <dd className="text-lg font-bold tabular-nums">{t.value}</dd>
              </div>
            ))}
          </dl>
          {withMoney && sum("bookings") > sum("paid") && (
            <p className="mt-1.5 text-xs text-cream/50">
              Altre {sum("bookings") - sum("paid")} senza caparra: contate nei coperti, non negli importi.
            </p>
          )}
          {booked.length > 1 && (
            <ul className="mt-2 divide-y divide-white/[0.06] text-sm">
              {booked.map((x) => (
                <li key={x.date} className="flex flex-wrap items-baseline gap-x-2 py-1.5">
                  <span className="font-semibold">{capitalize(formatDateLong(x.date))}</span>
                  <span className="text-cream/65">
                    {x.bookings} pren. · {x.covers} cop.
                    {x.paid > 0 && ` · caparre ${money(x.deposit_cents)} · in sala ${money(x.rest_cents)}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {paying > 0 && <p className="mt-1.5 text-xs text-cream/50">{paying === 1 ? "1 cliente sta pagando la caparra adesso" : `${paying} clienti stanno pagando la caparra adesso`}.</p>}
        </>
      )}
    </div>
  );
}

/* ---------- form ---------- */

function Editor({
  value: e,
  onChange,
  onCancel,
  onSave,
  busy,
  today,
  settings,
  events,
  stripe,
}: {
  value: EventSettings;
  onChange: (e: EventSettings) => void;
  onCancel: () => void;
  onSave: (e: EventSettings) => void;
  busy: boolean;
  today: string;
  settings: Settings;
  events: EventSettings[];
  stripe: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [newDate, setNewDate] = useState("");
  // the page address follows the title of a new event until edited by hand; a saved one never changes by itself
  const [slugByHand, setSlugByHand] = useState(e.title !== "");
  const up = (patch: Partial<EventSettings>) => onChange({ ...e, ...patch });
  const others = events.filter((x) => x.id !== e.id);
  const warnings = eventWarnings({ ...settings, events: [...others, e] }, e);

  const setTitle = (title: string) => up({ title, ...(slugByHand ? {} : { slug: uniqueSlug(eventSlug(title), others.map((x) => x.slug)) }) });
  // handy defaults: visible from today, until the first evening (or a week)
  const turnOn = (v: boolean) => up({ enabled: v, ...(v && !e.from ? { from: today, to: e.dates[0] && e.dates[0] >= today ? e.dates[0] : addDays(today, 7) } : {}) });
  const addDate = () => {
    if (!newDate || e.dates.includes(newDate)) return;
    up({ dates: [...e.dates, newDate].sort() });
    setNewDate("");
  };

  const submit = () => {
    const clean: EventSettings = { ...e, title: e.title.trim(), details: e.details.trim(), menu_it: e.menu_it.trim(), menu_en: e.menu_en.trim(), slug: e.slug.trim() };
    // same checks as the server (eventSchema), so the message comes before the round trip
    if (clean.enabled && !clean.image_url) return setError("Carica la locandina prima di pubblicare.");
    if (clean.enabled && (!clean.from || !clean.to)) return setError("Scegli il primo e l'ultimo giorno in cui l'evento si vede.");
    if (clean.from && clean.to && clean.from > clean.to) return setError("Il primo giorno viene dopo l'ultimo.");
    if (clean.enabled && clean.dates.length === 0) return setError("Aggiungi almeno una serata dell'evento prima di pubblicare.");
    if (clean.from && clean.dates.some((d) => d < clean.from)) return setError("Le serate non possono cadere prima del primo giorno in cui l'evento si vede.");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(clean.slug)) return setError("L'indirizzo della pagina può avere solo lettere minuscole, numeri e trattini.");
    if (others.some((x) => x.slug === clean.slug)) return setError("Un altro evento ha già questo indirizzo di pagina: cambialo.");
    if (clean.deposit_percent > 0 && clean.price <= 0) return setError("Per chiedere la caparra serve il prezzo a persona (oppure metti la caparra a 0).");
    if (clean.deposit_percent > 0 && clean.refund_days < 1) return setError("Scegli entro quanti giorni prima della serata la caparra viene rimborsata (da 1 a 60).");
    setError(null);
    // without a caparra the refund days don't matter, but they must stay valid
    onSave({ ...clean, refund_days: Math.max(1, clean.refund_days) });
  };

  const numberField = (key: "max_covers_lunch" | "max_covers_dinner") => (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={1000}
      value={e[key] || ""}
      placeholder="Nessun limite"
      onChange={(ev) => up({ [key]: Math.max(0, Math.round(Number(ev.target.value) || 0)) })}
      className={smallInput}
    />
  );

  return (
    <Card className="border-gold/40">
      <h2 className="font-display text-lg tracking-[0.06em]">{e.title || "Nuovo evento"}</h2>

      <div className="mt-5 space-y-6">
        <Toggle
          checked={e.enabled}
          onChange={turnOn}
          label="Mostra l'evento sul sito"
          hint="Spento, l'evento non esce anche se i giorni sono quelli giusti"
        />

        <div className="space-y-4">
          <FieldLabel label="Titolo" hint="es. “Menù Degustazione”">
            <input value={e.title} onChange={(ev) => setTitle(ev.target.value)} maxLength={80} className={smallInput} />
          </FieldLabel>
          <FieldLabel label="Dettagli" hint="Una riga con data, ora e prezzo, come li vuoi mostrare">
            <input value={e.details} onChange={(ev) => up({ details: ev.target.value })} maxLength={120} className={smallInput} />
          </FieldLabel>
          <FieldLabel label="Indirizzo della pagina" hint={`Il link sarà /eventi/${e.slug || "…"}. Solo lettere minuscole, numeri e trattini`}>
            <input
              value={e.slug}
              onChange={(ev) => {
                setSlugByHand(true);
                up({ slug: ev.target.value.toLowerCase().replace(/\s+/g, "-") });
              }}
              maxLength={60}
              autoCapitalize="none"
              spellCheck={false}
              className={smallInput}
            />
          </FieldLabel>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-cream/85">Locandina</h3>
          <p className="mb-3 mt-1 text-sm text-cream/55">
            Carica l&apos;immagine intera, anche verticale: il cliente la ingrandisce con due dita per leggere i dettagli. Meglio se il testo è grande e nitido.
          </p>
          <ImagePicker value={e.image_url} onChange={(url) => up({ image_url: url })} maxSide={POSTER_SIDE} poster />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-cream/85">Quando si vede sul sito</h3>
          <p className="mb-3 mt-1 text-sm text-cream/55">Il sito la mostra da solo dal primo all&apos;ultimo giorno (entrambi inclusi) e poi la toglie.</p>
          <div className="grid grid-cols-2 gap-3">
            <FieldLabel label="Dal">
              <input type="date" value={e.from} onChange={(ev) => up({ from: ev.target.value })} className={`${smallInput} [color-scheme:dark]`} />
            </FieldLabel>
            <FieldLabel label="Al">
              <input type="date" value={e.to} min={e.from || undefined} onChange={(ev) => up({ to: ev.target.value })} className={`${smallInput} [color-scheme:dark]`} />
            </FieldLabel>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-cream/85">Serate dell&apos;evento</h3>
          <p className="mb-3 mt-1 text-sm text-cream/55">
            I giorni in cui l&apos;evento si svolge davvero (almeno uno per pubblicarlo). Possono cadere dopo l&apos;ultimo giorno in cui si vede, non prima del primo.
          </p>
          {e.dates.length > 0 && (
            <ul className="mb-3 flex flex-wrap gap-2">
              {e.dates.map((d) => (
                <li key={d} className="flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 py-1 pl-4 pr-1 text-sm font-semibold">
                  {capitalize(formatDateLong(d))}
                  <button type="button" onClick={() => up({ dates: e.dates.filter((x) => x !== d) })} className="grid h-9 w-9 place-items-center rounded-full text-cream/70 hover:bg-white/10" aria-label={`Togli la serata del ${formatDateLong(d)}`}>
                    <IconTrash className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-end gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Nuova serata</span>
              <input type="date" value={newDate} onChange={(ev) => setNewDate(ev.target.value)} className={`${smallInput} [color-scheme:dark]`} />
            </label>
            <button type="button" onClick={addDate} disabled={!newDate || e.dates.includes(newDate)} className="btn btn-line min-h-12 px-4 text-xs disabled:opacity-40">
              <IconPlus className="h-4 w-4" /> Aggiungi
            </button>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-cream/85">Servizio</legend>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SERVICES.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={e.service === s.value}
                onClick={() => up({ service: s.value })}
                className={`min-h-14 rounded-lg border px-4 py-2 text-left transition-colors ${
                  e.service === s.value ? "border-gold bg-gold/15 text-gold-light" : "border-white/15 text-cream/75 hover:border-white/30"
                }`}
              >
                <span className="block font-semibold">{s.label}</span>
                <span className="block text-xs text-cream/55">{s.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FieldLabel label="Prezzo a persona (€)" hint="Vuoto = non indicato">
            <input
              type="number"
              inputMode="decimal"
              min={0}
              max={5000}
              step="0.01"
              value={e.price || ""}
              onChange={(ev) => up({ price: Math.max(0, Math.round((Number(ev.target.value) || 0) * 100) / 100) })}
              className={smallInput}
            />
          </FieldLabel>
          {e.service !== "dinner" && (
            <FieldLabel label="Posti a pranzo" hint="Coperti massimi">
              {numberField("max_covers_lunch")}
            </FieldLabel>
          )}
          {e.service !== "lunch" && (
            <FieldLabel label="Posti a cena" hint="Coperti massimi">
              {numberField("max_covers_dinner")}
            </FieldLabel>
          )}
        </div>

        <DepositFields e={e} up={up} stripe={stripe} today={today} />

        <div className="space-y-4">
          <FieldLabel label="Menù (italiano)" hint="Facoltativo. Una voce per riga: scrivilo come deve comparire, nulla viene aggiunto dal sito">
            <textarea value={e.menu_it} onChange={(ev) => up({ menu_it: ev.target.value })} rows={6} maxLength={3000} className={`${smallInput} !min-h-32`} />
          </FieldLabel>
          <FieldLabel label="Menù (inglese)" hint="Facoltativo, per i clienti stranieri">
            <textarea value={e.menu_en} onChange={(ev) => up({ menu_en: ev.target.value })} rows={6} maxLength={3000} className={`${smallInput} !min-h-32`} />
          </FieldLabel>
        </div>

        <Toggle
          checked={e.only_event}
          onChange={(v) => up({ only_event: v })}
          label="Solo menu evento"
          hint="Nelle serate dell'evento e nel suo servizio non si accettano prenotazioni normali: si può prenotare solo il menu. Il servizio non coperto (es. il pranzo di un evento a cena) resta prenotabile. Le prenotazioni già fatte non vengono toccate."
        />

        <Toggle
          checked={e.popup}
          onChange={(v) => up({ popup: v })}
          label="Apri anche come finestra all'ingresso"
          hint="Compare una volta a visita sulla pagina iniziale, il cliente la chiude con la X."
        />
        <Toggle
          checked={e.bar}
          onChange={(v) => up({ bar: v })}
          label="Mostra anche nella barra in cima al sito"
          hint="Titolo e dettagli con “Guarda la locandina”: toccandola la locandina si riapre su qualsiasi pagina. Se è acceso l'Avviso in Locale e orari, si vede quello."
        />
      </div>

      {warnings.length > 0 && (
        <div role="status" className="mt-6 rounded-md bg-ember/15 px-4 py-3 text-sm">
          <p className="font-semibold">Controlla prima di pubblicare</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-cream/80">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-5 rounded-md bg-ember/15 px-4 py-3 text-sm">
          {error}
        </p>
      )}

      <div className="mt-6 flex gap-2">
        <button type="button" onClick={onCancel} className="btn btn-line min-h-12 px-5 text-xs">
          Annulla
        </button>
        <button type="button" onClick={submit} disabled={busy} className="btn btn-gold min-h-12 flex-1 px-6 text-xs disabled:opacity-60">
          {busy ? "Salvo…" : e.enabled ? "Salva e pubblica" : "Salva"}
        </button>
      </div>
    </Card>
  );
}
