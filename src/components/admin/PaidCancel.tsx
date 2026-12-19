"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cancelPaidBookingAction } from "@/app/gestore-prometeo-2026/actions";
import { money, refundable } from "@/lib/deposit";
import { whatsappText } from "@/lib/messages";
import { whatsappHref } from "@/lib/site";
import { formatDateLong } from "@/lib/time";
import type { Booking, BookingPayment, Settings } from "@/lib/types";
import { IconWhatsapp } from "../Icons";
import { useToast } from "./ui";

type Choice = "refund" | "retain";

/**
 * Cancelling a booking whose caparra is paid: the staff says what happens to the money
 * (back to the guest, or kept by the restaurant), then confirms. Nothing is ever dropped silently.
 */
export function PaidCancel({ b, p, settings, today, onClose }: { b: Booking; p: BookingPayment; settings: Settings; today: string; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, start] = useTransition();
  const [choice, setChoice] = useState<Choice | null>(null);
  // done, but the guest did not get the WhatsApp message: offer it ready to send
  const [tell, setTell] = useState<{ title: string; error?: string } | null>(null);
  const deposit = money(p.deposit_cents);
  const inTime = refundable(p, today);

  const run = (c: Choice) =>
    start(async () => {
      const res = await cancelPaidBookingAction(b.id, c === "refund");
      if (!res.ok) return toast(res.error, "error");
      const done = c === "refund" ? `Annullata · caparra ${deposit} rimborsata` : `Annullata · caparra ${deposit} trattenuta`;
      const wa = res.whatsapp;
      if (wa?.sent) {
        toast(`${done} · cliente avvisato su WhatsApp`);
        return router.refresh();
      }
      setTell({ title: done, error: wa && !wa.skipped ? wa.error : undefined });
    });

  if (tell)
    return (
      <div className="space-y-3 rounded-xl border border-gold/40 bg-gold/[0.07] p-3" role="status">
        <p className="font-semibold text-gold-light">{tell.title}</p>
        <p className="text-cream/80">{tell.error ? `WhatsApp non inviato (${tell.error}): avvisa tu il cliente, il messaggio è già scritto.` : "Avvisa il cliente: il messaggio è già scritto."}</p>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <a href={whatsappHref(b.phone, whatsappText("cancelled", b, settings))} target="_blank" rel="noopener" className="btn btn-gold min-h-11 px-3 text-xs">
            <IconWhatsapp className="h-4 w-4" /> Invia su WhatsApp
          </a>
          <button type="button" onClick={() => router.refresh()} className="btn btn-line min-h-11 px-5 text-xs text-cream/85">
            Fatto
          </button>
        </div>
      </div>
    );

  if (choice)
    return (
      <div className="space-y-3 rounded-xl border border-ember/50 bg-ember/[0.08] p-3">
        <p className="font-semibold">
          {choice === "refund" ? `Annulli la prenotazione di ${b.name} e rimborsi ${deposit}?` : `Annulli la prenotazione di ${b.name} e trattieni ${deposit}?`}
        </p>
        <p className="text-cream/70">
          {choice === "refund" ? "Il rimborso parte subito su Stripe, sulla stessa carta del pagamento. Non si può annullare." : "Il cliente non riceve nulla indietro."}
        </p>
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={() => setChoice(null)} disabled={busy} className="btn btn-line min-h-11 px-4 text-xs text-cream/85">
            Indietro
          </button>
          <button type="button" onClick={() => run(choice)} disabled={busy} className="btn min-h-11 bg-ember px-3 text-xs text-ink disabled:opacity-60">
            {busy ? "Annullo…" : choice === "refund" ? "Sì, annulla e rimborsa" : "Sì, annulla e trattieni"}
          </button>
        </div>
      </div>
    );

  const option = "flex min-h-12 w-full flex-col items-start justify-center rounded-xl border px-4 py-2.5 text-left transition-colors";
  return (
    <div className="space-y-2.5 rounded-xl border border-ember/40 bg-ember/[0.06] p-3">
      <p className="font-semibold">La caparra di {deposit} è pagata: cosa ne fai?</p>
      <p className="text-cream/70">
        {inTime
          ? `Il cliente è ancora nei termini: rimborso previsto se disdice entro ${formatDateLong(p.refund_until)}.`
          : `Il termine per il rimborso è passato (era ${formatDateLong(p.refund_until)}).`}
      </p>
      <button type="button" onClick={() => setChoice("refund")} className={`${option} ${inTime ? "border-gold/60 bg-gold/10" : "border-white/15 hover:border-white/30"}`}>
        <span className="font-semibold">Annulla e rimborsa la caparra ({deposit})</span>
        <span className="text-xs text-cream/60">Disdetta nei termini, o la decisione è del ristorante</span>
      </button>
      <button type="button" onClick={() => setChoice("retain")} className={`${option} ${inTime ? "border-white/15 hover:border-white/30" : "border-gold/60 bg-gold/10"}`}>
        <span className="font-semibold">Annulla e trattieni la caparra</span>
        <span className="text-xs text-cream/60">Il cliente ha disdetto oltre il termine o non si è presentato</span>
      </button>
      <button type="button" onClick={onClose} className="min-h-11 text-sm font-semibold text-cream/60 underline underline-offset-4">
        No, lascia la prenotazione
      </button>
    </div>
  );
}
