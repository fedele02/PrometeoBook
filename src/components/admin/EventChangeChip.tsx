import { formatDateLong, formatMoment } from "@/lib/time";
import type { Booking, EventChange, Settings } from "@/lib/types";

/*
 * What the restaurant did to a booking's evening (moved or cancelled) and, after a move, what the
 * guest answered. No hooks: used by server pages and client components alike.
 */

type Change = Pick<Booking, "status" | "event_change">;

/** Short label for a booking row, or null when its evening was not touched. */
export function changeSummary(b: Change, s: Pick<Settings, "eventChange">): { chip: string; line: string; cls: string } | null {
  const c: EventChange | null | undefined = b.event_change;
  if (!c) return null;
  const from = formatDateLong(c.from.date);
  if (c.type === "cancelled") return { chip: "Annullata dal ristorante", line: `Serata del ${from} annullata dal ristorante`, cls: "bg-white/10 text-cream/70" };
  switch (c.choice) {
    case "accepted":
      return { chip: "Spostata: ha accettato", line: `Serata spostata dal ${from}: il cliente ha accettato la nuova data`, cls: "bg-ok/15 text-ok" };
    case "refund":
      return { chip: "Spostata: ha chiesto il rimborso", line: `Serata spostata dal ${from}: il cliente ha chiesto il rimborso`, cls: "bg-white/10 text-cream/70" };
    case "default": {
      const refund = (c.kind === "force_majeure" ? s.eventChange.forceMajeure : s.eventChange.restaurant) === "refund";
      return {
        chip: refund ? "Spostata: nessuna risposta, rimborsata" : "Spostata: nessuna risposta, resta",
        line: `Serata spostata dal ${from}: nessuna risposta entro la scadenza, ${refund ? "caparra rimborsata" : "resta sulla nuova data"}`,
        cls: "bg-gold/15 text-gold-light",
      };
    }
    default:
      return {
        chip: "Spostata: in attesa di risposta",
        line: `Serata spostata dal ${from}: il cliente non ha ancora risposto${c.deadline ? ` (può scegliere fino a ${formatMoment(c.deadline)})` : ""}`,
        cls: "bg-ember/20 text-ember",
      };
  }
}

/** Compact chip, used on the booking board: "Spostata dal 20 novembre" / "Annullata dal ristorante". */
export function ChangeChip({ b, s, short }: { b: Change; s: Pick<Settings, "eventChange">; short?: boolean }) {
  const d = changeSummary(b, s);
  if (!d || !b.event_change) return null;
  const label = short ? (b.event_change.type === "cancelled" ? "Annullata dal ristorante" : `Spostata dal ${formatDateLong(b.event_change.from.date)}`) : d.chip;
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${d.cls}`}>{label}</span>;
}
