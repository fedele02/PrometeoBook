"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveEventAction } from "@/app/gestore-prometeo-2026/actions";
import { eventPeriodLabel, eventState } from "@/lib/event";
import { ADMIN_PATH } from "@/lib/pwa";
import { addDays } from "@/lib/time";
import type { EventSettings } from "@/lib/types";
import { IconChevron } from "../Icons";
import { ImagePicker, POSTER_SIDE } from "./ImagePicker";
import { Card, FieldLabel, PageTitle, Toggle, smallInput, useToast } from "./ui";

const STATE = {
  live: { label: "Visibile adesso", cls: "bg-ok/15 text-ok" },
  next: { label: "In programma", cls: "bg-gold/15 text-gold-light" },
  past: { label: "Terminato", cls: "bg-white/[0.06] text-cream/55" },
  empty: { label: "Incompleto", cls: "bg-ember/15 text-ember" },
  off: { label: "Spento", cls: "bg-white/[0.06] text-cream/55" },
} as const;

/** Gestione → Evento: the poster, the days it shows, and whether it also opens as a popup. */
export function EventManager({ initial, today }: { initial: EventSettings; today: string }) {
  const router = useRouter();
  const toast = useToast();
  const [e, setE] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [busy, start] = useTransition();
  const up = (patch: Partial<EventSettings>) => setE((x) => ({ ...x, ...patch }));
  const dirty = JSON.stringify(e) !== saved;
  const state = STATE[eventState(e, today)];

  const save = () =>
    start(async () => {
      const res = await saveEventAction(e);
      if (!res.ok) return toast(res.error, "error");
      setSaved(JSON.stringify(e));
      toast(e.enabled ? "Evento pubblicato" : "Salvato (evento spento)");
      router.refresh();
    });

  // handy defaults: the first day is today, the last a week later
  const turnOn = (v: boolean) => up({ enabled: v, ...(v && !e.from ? { from: today, to: addDays(today, 7) } : {}) });
  const ready = e.image_url !== "" && e.from !== "" && e.to !== "";

  return (
    <div className="pb-28">
      <Link href={`${ADMIN_PATH}/locale`} className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-cream/60 hover:text-cream">
        <IconChevron dir="left" className="h-4 w-4" /> Locale e orari
      </Link>
      <PageTitle title="Evento in evidenza" subtitle="Una locandina (menù speciale, serata, offerta della settimana) che esce da sola nei giorni che scegli." />

      <div className="space-y-5">
        <Card>
          <Toggle
            checked={e.enabled}
            onChange={turnOn}
            label="Mostra l'evento sul sito"
            hint="Spento, la locandina non esce anche se i giorni sono quelli giusti"
          />
          <p className="mt-4">
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${state.cls}`}>{state.label}</span>
            {e.enabled && e.from && e.to && <span className="ml-3 text-sm text-cream/60">{eventPeriodLabel(e)}</span>}
          </p>
        </Card>

        <Card>
          <h2 className="font-display text-lg tracking-[0.06em]">Locandina</h2>
          <p className="mb-4 mt-1 text-sm text-cream/55">
            Carica l&apos;immagine intera, anche verticale: il cliente la ingrandisce con due dita per leggere i dettagli. Meglio se il testo è grande e nitido.
          </p>
          <ImagePicker value={e.image_url} onChange={(url) => up({ image_url: url })} maxSide={POSTER_SIDE} poster />
        </Card>

        <Card>
          <h2 className="font-display text-lg tracking-[0.06em]">Quando si vede</h2>
          <p className="mb-4 mt-1 text-sm text-cream/55">Il sito la mostra da solo dal primo all&apos;ultimo giorno (entrambi inclusi) e poi la toglie.</p>
          <div className="grid grid-cols-2 gap-3">
            <FieldLabel label="Dal">
              <input type="date" value={e.from} onChange={(ev) => up({ from: ev.target.value })} className={`${smallInput} [color-scheme:dark]`} />
            </FieldLabel>
            <FieldLabel label="Al">
              <input type="date" value={e.to} min={e.from || undefined} onChange={(ev) => up({ to: ev.target.value })} className={`${smallInput} [color-scheme:dark]`} />
            </FieldLabel>
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg tracking-[0.06em]">Testi accanto alla locandina</h2>
          <p className="mb-4 mt-1 text-sm text-cream/55">Facoltativi: compaiono sopra il menu, vicino alla locandina piccola.</p>
          <div className="space-y-4">
            <FieldLabel label="Titolo" hint="es. “Menù Degustazione”">
              <input value={e.title} onChange={(ev) => up({ title: ev.target.value })} maxLength={80} className={smallInput} />
            </FieldLabel>
            <FieldLabel label="Dettagli" hint="Una riga con data, ora e prezzo, come li vuoi mostrare">
              <input value={e.details} onChange={(ev) => up({ details: ev.target.value })} maxLength={120} className={smallInput} />
            </FieldLabel>
          </div>
        </Card>

        <Card>
          <Toggle
            checked={e.popup}
            onChange={(v) => up({ popup: v })}
            label="Apri anche come finestra all'ingresso"
            hint="Compare una volta a visita sulla pagina iniziale, il cliente la chiude con la X. Sopra il menu resta comunque."
          />
        </Card>

        <Card>
          <Toggle
            checked={e.bar}
            onChange={(v) => up({ bar: v })}
            label="Mostra anche nella barra in cima al sito"
            hint="Titolo e dettagli con “Guarda la locandina”: toccandola la locandina si riapre su qualsiasi pagina. Se è acceso l'Avviso in Locale e orari, si vede quello."
          />
        </Card>
      </div>

      {/* save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur md:left-64">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <p className="min-w-0 flex-1 text-sm text-cream/60">
            {dirty ? (e.enabled && !ready ? "Mancano la locandina o i giorni" : "Modifiche non pubblicate") : "Tutto pubblicato"}
          </p>
          <button type="button" onClick={save} disabled={busy || !dirty} className="btn btn-gold min-h-12 px-6 text-xs disabled:opacity-40">
            {busy ? "Salvo…" : "Pubblica"}
          </button>
        </div>
      </div>
    </div>
  );
}
