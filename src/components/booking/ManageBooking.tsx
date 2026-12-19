"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { cancelMyBooking, changeMyBooking, chooseMovedEvening, getAvailability, resumePayment, type Availability } from "@/app/(site)/prenota/actions";
import { bookingDepositTerms, money, PAYMENT_LABEL, refundable } from "@/lib/deposit";
import { DepositSummary } from "./DepositBits";
import { forgetBooking, rememberBooking } from "@/lib/guest-bookings";
import { telHref } from "@/lib/site";
import { capitalize, formatDateLong, romeNow } from "@/lib/time";
import type { AppliedPromotion, BookingPayment, BookingStatus, EventChange, Settings } from "@/lib/types";
import { onlineStatus } from "@/lib/customers";
import { percentLabel, promotionFor } from "@/lib/promotions";
import { IconCalendar, IconCheck, IconClock, IconGift, IconPhone, IconSparkle, IconTag, IconUser, IconUsers, IconWhatsapp } from "../Icons";
import { Calendar } from "./Calendar";
import { Choice, ErrorBox, MorePeople, PromoNote, Slots, Title } from "./parts";
import { MovedEvening, MoveOutcome, RefundBanner, TermsAccepted } from "./ManageEventBits";
import { cancelledText, noChoiceFor } from "@/lib/legal/event-change-text";

type GuestBooking = {
  date: string;
  time: string;
  people: number;
  name: string;
  phone: string;
  notes: string;
  status: BookingStatus;
  /** discount saved when booked */
  promotion: AppliedPromotion | null;
  /** booked with the birthday link: the offer */
  birthdayOffer: string | null;
  /** booked for an event: its title (an event booking is not changed online, only cancelled) */
  eventTitle: string | null;
  /** event booking with a caparra */
  payment: BookingPayment | null;
  /** the restaurant moved or cancelled the evening */
  eventChange: EventChange | null;
  /** waiting for the caparra: "HH:MM" until which the seats are held */
  payUntil: string | null;
};

const STATUS: Record<BookingStatus, { label: string; dot: string }> = {
  pending: { label: "In attesa di conferma", dot: "bg-ember" },
  confirmed: { label: "Confermata", dot: "bg-ok" },
  declined: { label: "Non accettata", dot: "bg-ink/40" },
  cancelled: { label: "Annullata", dot: "bg-ink/40" },
  awaiting_payment: { label: "In attesa di pagamento", dot: "bg-gold-deep" },
};

const guests = (n: number) => `${n} ${n === 1 ? "persona" : "persone"}`;

export function ManageBooking({
  token,
  settings,
  booking,
  onlyDates,
  canManage,
  payReturn = null,
}: {
  token: string;
  settings: Settings;
  booking: GuestBooking;
  /** birthday booking: the days it can be moved to */
  onlyDates: string[] | null;
  canManage: boolean;
  /** back from Stripe: paid ("ok") or left the payment page ("annullato") */
  payReturn?: "ok" | "annullato" | null;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"view" | "edit" | "cancel">("view");
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [today] = useState(() => romeNow().date);
  const active = booking.status === "pending" || booking.status === "confirmed";
  const pay = booking.payment;
  const awaiting = booking.status === "awaiting_payment";
  // a paid caparra comes back if the guest cancels until the deadline
  const paid = pay?.status === "paid";
  const giveBack = !!pay && paid && refundable(pay, today);
  const ec = booking.eventChange;
  // a moved evening waits for the guest's choice: the refund button replaces the normal cancellation
  const movedPending = ec?.type === "moved" && ec.choice === "pending" && active;
  const movedDone = ec?.type === "moved" && !!ec.choice && ec.choice !== "pending";
  const depositPaid = pay && (pay.status === "paid" || pay.status === "refunded") ? pay.deposit_cents : null;
  const [choiceError, setChoiceError] = useState<string | null>(null);
  const choose = (choice: "accept" | "refund") =>
    start(async () => {
      setChoiceError(null);
      const res = await chooseMovedEvening(token, choice);
      if (res.ok) router.refresh();
      else setChoiceError(res.error);
    });

  // keep the phone's list of bookings in sync with what the restaurant has
  useEffect(() => {
    if (active) rememberBooking({ token, date: booking.date, time: booking.time, people: booking.people });
    else forgetBooking(token);
  }, [active, token, booking.date, booking.time, booking.people]);

  const st = STATUS[booking.status];
  const rows = [
    ...(booking.eventTitle ? [{ icon: IconSparkle, label: "Evento", value: booking.eventTitle }] : []),
    { icon: IconCalendar, label: "Giorno", value: capitalize(formatDateLong(booking.date)) },
    { icon: IconClock, label: "Ora", value: booking.time },
    { icon: IconUsers, label: "Persone", value: guests(booking.people) },
    { icon: IconUser, label: "A nome di", value: booking.name },
    { icon: IconWhatsapp, label: "WhatsApp", value: booking.phone },
    ...(booking.promotion ? [{ icon: IconTag, label: "Sconto", value: `${percentLabel(booking.promotion.percent)} · ${booking.promotion.name}` }] : []),
    ...(booking.birthdayOffer ? [{ icon: IconGift, label: "Compleanno", value: capitalize(booking.birthdayOffer) }] : []),
    ...(pay && pay.status !== "awaiting" && pay.status !== "expired"
      ? [{ icon: IconCheck, label: "Caparra", value: `${money(pay.deposit_cents)} · ${PAYMENT_LABEL[pay.status].it.replace(/^Caparra /, "")}` }]
      : []),
  ];

  const payNow = () =>
    start(async () => {
      const res = await resumePayment(token);
      if (res.ok) window.location.assign(res.url);
      else {
        setNotice(res.error);
        router.refresh();
      }
    });

  const cancel = () =>
    start(async () => {
      const res = await cancelMyBooking(token);
      if (res.ok) {
        setMode("view");
        setNotice(
          awaiting
            ? "Prenotazione annullata: non è stato addebitato nulla."
            : giveBack
              ? `Prenotazione annullata. La caparra di ${money(pay!.deposit_cents)} ti viene rimborsata sulla carta usata per pagare: l'accredito richiede di solito 5–10 giorni lavorativi.`
              : paid
                ? `Prenotazione annullata. Il termine per il rimborso era passato: la caparra di ${money(pay!.deposit_cents)} resta al ristorante.`
                : "Prenotazione annullata. Grazie per avercelo fatto sapere.",
        );
        router.refresh();
      } else setNotice(res.error);
    });

  if (mode === "edit")
    return (
      <EditBooking
        token={token}
        settings={settings}
        booking={booking}
        onlyDates={onlyDates}
        onClose={(msg) => {
          setMode("view");
          if (msg) {
            setNotice(msg);
            router.refresh();
          }
        }}
      />
    );

  return (
    <div className="border border-ink/15 bg-white p-6 sm:p-8">
      {paid && pay && active && <RefundBanner pay={pay} today={today} />}
      <p className="inline-flex items-center gap-2 rounded-full bg-ink/[0.06] px-3 py-1 text-sm font-semibold">
        <span className={`h-2 w-2 rounded-full ${st.dot}`} aria-hidden />
        {st.label}
      </p>

      <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/15">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-4 py-3">
            <Icon className="h-5 w-5 shrink-0 text-ink/50" />
            <dt className="w-24 shrink-0 text-ink/60">{label}</dt>
            <dd className="min-w-0 flex-1 break-words text-right font-semibold">{value}</dd>
          </div>
        ))}
        {booking.birthdayOffer && (
          <div className="py-3">
            <dt className="text-ink/60">Per l&apos;offerta di compleanno</dt>
            <dd className="mt-1">Mostra al personale un documento d&apos;identità con la data di nascita.</dd>
          </div>
        )}
        {booking.promotion?.conditions && (
          <div className="py-3">
            <dt className="text-ink/60">Condizioni dello sconto</dt>
            <dd className="mt-1 break-words">{booking.promotion.conditions}</dd>
          </div>
        )}
        {booking.notes && (
          <div className="py-3">
            <dt className="text-ink/60">Richieste particolari</dt>
            <dd className="mt-1 break-words">{booking.notes}</dd>
          </div>
        )}
      </dl>

      {notice && (
        <p role="status" className="mt-6 border-l-2 border-ok bg-ok/10 px-4 py-3 font-semibold">
          {notice}
        </p>
      )}

      {payReturn === "ok" && paid && booking.status === "confirmed" && !notice && (
        <div role="status" className="mt-6 border-l-2 border-ok bg-ok/10 px-4 py-3">
          <p className="font-semibold">Pagamento riuscito: la prenotazione è confermata.</p>
          <p lang="en" className="mt-1 text-ink/70">
            Payment successful: your booking is confirmed.
          </p>
          {booking.phone && <p className="mt-1 text-ink/75">Ti mandiamo la conferma su WhatsApp e Stripe ti invia la ricevuta via email.</p>}
        </div>
      )}

      {movedPending && ec && (
        <MovedEvening
          change={ec}
          eventTitle={booking.eventTitle ?? "Evento"}
          deposit={depositPaid}
          noChoice={noChoiceFor(settings, ec.kind)}
          termsAt={pay?.terms_at || null}
          pending={pending}
          error={choiceError}
          onChoose={choose}
        />
      )}

      {awaiting && (
        <div className="mt-6 border-l-2 border-gold-deep bg-paper px-4 py-4">
          <p className="font-semibold">{payReturn === "annullato" ? "Pagamento non completato." : "Manca il pagamento della caparra."}</p>
          <p className="mt-1 text-ink/75">
            La prenotazione non è ancora confermata. {booking.payUntil ? `I posti restano tenuti fino alle ${booking.payUntil}.` : ""}
          </p>
          <p lang="en" className="mt-1 text-[0.95rem] text-ink/60">
            Payment not completed yet: your booking is not confirmed.{booking.payUntil ? ` Seats are held until ${booking.payUntil}.` : ""}
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <button type="button" onClick={payNow} disabled={pending} className="btn btn-dark w-full disabled:opacity-60">
              {pending ? "Un momento…" : pay ? `Paga la caparra di ${money(pay.deposit_cents)}` : "Completa il pagamento"}
            </button>
            <button type="button" onClick={cancel} disabled={pending} className="btn btn-line w-full disabled:opacity-60">
              Annulla la prenotazione
            </button>
          </div>
        </div>
      )}

      {pay && (paid || awaiting) && (
        <DepositSummary className="mt-6" it={bookingDepositTerms("it", pay, booking.people, today)} en={bookingDepositTerms("en", pay, booking.people, today)} />
      )}

      {pay?.terms_at && pay.status !== "awaiting" && pay.status !== "expired" && <TermsAccepted at={pay.terms_at} version={pay.terms_version} />}

      {!awaiting && (
        <div className="mt-6 border-l-2 border-ink bg-paper px-4 py-4">
          {booking.status === "pending" && (
            <>
              <p className="font-semibold">Questa è una richiesta, non ancora confermata.</p>
              <p className="mt-1 text-ink/75">
                Il ristorante ti invierà la conferma con un messaggio WhatsApp al numero{" "}
                <span className="whitespace-nowrap font-semibold text-ink">{booking.phone}</span>.
              </p>
            </>
          )}
          {booking.status === "confirmed" && (
            <>
              <p className="font-semibold">Ti aspettiamo!</p>
              <p className="mt-1 text-ink/75">
                {paid
                  ? `A fine pasto, quando paghi il conto, la caparra di ${money(pay!.deposit_cents)} viene scalata: paghi solo il resto.`
                  : "Se cambia qualcosa puoi modificare o annullare la prenotazione da qui."}
              </p>
            </>
          )}
          {booking.status === "declined" && (
            <>
              <p className="font-semibold">Il ristorante non ha potuto accettare questa richiesta.</p>
              <p className="mt-1 text-ink/75">Prova con un altro giorno o un altro orario: saremo felici di accoglierti.</p>
            </>
          )}
          {booking.status === "cancelled" && pay?.status === "expired" && (
            <>
              <p className="font-semibold">Il pagamento della caparra non è stato completato.</p>
              <p className="mt-1 text-ink/75">La prenotazione non è valida e non è stato addebitato nulla. Puoi prenotare di nuovo, se ci sono ancora posti.</p>
            </>
          )}
          {movedDone && ec && !movedPending && (
            <>
              <p className="font-semibold">{ec.choice === "refund" || booking.status === "cancelled" ? "Questa prenotazione è stata annullata." : "La serata è stata spostata."}</p>
              <MoveOutcome change={ec} status={booking.status} deposit={depositPaid} refundUntil={pay?.refund_until ?? null} />
            </>
          )}
          {booking.status === "cancelled" && pay?.status !== "expired" && ec?.type === "cancelled" && (
            <>
              <p className="font-semibold">Questa prenotazione è stata annullata dal ristorante.</p>
              <p className="mt-1 text-ink/75">{cancelledText("it", ec, booking.eventTitle ?? "Evento", depositPaid)}</p>
              <p lang="en" className="mt-1 text-[0.95rem] text-ink/60">
                {cancelledText("en", ec, booking.eventTitle ?? "Evento", depositPaid)}
              </p>
            </>
          )}
          {booking.status === "cancelled" && pay?.status !== "expired" && !movedDone && ec?.type !== "cancelled" && (
            <>
              <p className="font-semibold">Questa prenotazione è stata annullata.</p>
              {pay?.status === "refunded" && (
                <p className="mt-1 text-ink/75">
                  La caparra di {money(pay.deposit_cents)} è stata rimborsata sulla carta usata per pagare: l&apos;accredito richiede di solito 5–10 giorni lavorativi.
                </p>
              )}
              {pay?.status === "retained" && <p className="mt-1 text-ink/75">La caparra di {money(pay.deposit_cents)} è stata trattenuta dal ristorante.</p>}
            </>
          )}
        </div>
      )}

      {active && canManage && mode === "view" && (
        <div className="mt-6 flex flex-col gap-3">
          {booking.eventTitle ? (
            <p className="text-ink/70">Per modificare la prenotazione di un evento chiamaci.</p>
          ) : (
            <button type="button" onClick={() => setMode("edit")} className="btn btn-dark w-full">
              Modifica la prenotazione
            </button>
          )}
          {!movedPending && (
            <button type="button" onClick={() => setMode("cancel")} className="btn btn-line w-full">
              Annulla la prenotazione
            </button>
          )}
        </div>
      )}

      {active && canManage && mode === "cancel" && (
        <div className="mt-6 border border-ember/50 p-5" role="alertdialog" aria-labelledby="cancel-title">
          <p id="cancel-title" className="text-lg font-semibold">
            Vuoi davvero annullare?
          </p>
          <p className="mt-1 text-ink/70">I posti torneranno liberi per altri ospiti.</p>
          {paid && pay && (
            <p className={`mt-3 border-l-2 px-3 py-2 font-semibold ${giveBack ? "border-ok bg-ok/10" : "border-ember bg-ember/10"}`}>
              {giveBack
                ? `La caparra di ${money(pay.deposit_cents)} ti verrà rimborsata.`
                : `Il termine per il rimborso è passato: la caparra di ${money(pay.deposit_cents)} resterà al ristorante.`}
              <span lang="en" className="mt-1 block text-[0.95rem] font-normal text-ink/65">
                {giveBack
                  ? `Your ${money(pay.deposit_cents, "en")} deposit will be refunded.`
                  : `The refund deadline has passed: your ${money(pay.deposit_cents, "en")} deposit will be kept by the restaurant.`}
              </span>
            </p>
          )}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setMode("view")} className="btn btn-line">
              No, torna indietro
            </button>
            <button type="button" onClick={cancel} disabled={pending} className="btn btn-dark disabled:opacity-60">
              {pending ? "Un momento…" : paid && !giveBack ? "Sì, annulla comunque" : "Sì, annulla"}
            </button>
          </div>
        </div>
      )}

      {active && !canManage && (
        <div className="mt-6">
          <p className="text-ink/70">Mancano poche ore: per modifiche o per annullare chiamaci.</p>
          {settings.phone && (
            <a href={telHref(settings.phone)} className="btn btn-dark mt-3 w-full">
              <IconPhone className="h-5 w-5" /> Chiama {settings.phone}
            </a>
          )}
        </div>
      )}

      {!active && !awaiting && (
        <Link href="/prenota" className="btn btn-dark mt-6 w-full">
          Prenota di nuovo
        </Link>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function EditBooking({
  token,
  settings,
  booking,
  onlyDates,
  onClose,
}: {
  token: string;
  settings: Settings;
  booking: GuestBooking;
  onlyDates: string[] | null;
  onClose: (message?: string) => void;
}) {
  const [today] = useState(() => romeNow().date);
  const [people, setPeople] = useState(booking.people);
  const [date, setDate] = useState(booking.date);
  const [time, setTime] = useState<string | null>(booking.time);
  const [notes, setNotes] = useState(booking.notes);
  const [avail, setAvail] = useState<Availability | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  const [saving, startSaving] = useTransition();
  const max = settings.booking.maxCoversPerService;
  // same rule as the server: same date and time keep the discount promised, otherwise the new one (or none)
  const sameSlot = date === booking.date && time === booking.time;
  // a birthday booking keeps its offer and never takes a promotion
  const nextPromo = !time || onlyDates ? null : sameSlot ? booking.promotion : promotionFor(settings, date, time);
  const losesPromo = !!booking.promotion && !!time && !nextPromo;

  // free times for the chosen day and party size (the booking's own seats count as free)
  useEffect(() => {
    startLoading(async () => {
      const next = await getAvailability(date, people, token);
      setAvail(next);
      // the chosen time stays if it is still free for the new party size, otherwise ask again
      setTime((t) => (t && !next.closed && next.services.some((svc) => svc.slots.some((sl) => sl.time === t && sl.free)) ? t : null));
    });
  }, [date, people, token]);

  const pickPeople = (n: number) => {
    setPeople(n);
  };
  const pickDate = (d: string) => {
    setDate(d);
    setTime(null);
  };

  const save = () => {
    if (!time) return setError("Scegli un orario.");
    setError(null);
    startSaving(async () => {
      const res = await changeMyBooking(token, { date, time, people, notes });
      if (res.ok)
        onClose(
          res.status === "confirmed"
            ? "Modifica salvata: la prenotazione resta confermata."
            : "Modifica inviata: il ristorante la riconfermerà con un messaggio WhatsApp.",
        );
      else {
        setError(res.error);
        if (res.slotFull) {
          setTime(null);
          setAvail(await getAvailability(date, people, token));
        }
      }
    });
  };

  return (
    <div className="border border-ink/15 bg-white p-5 sm:p-7">
      <Title>Modifica la prenotazione</Title>
      <p className="mt-1 text-ink/60">
        {!onlyDates && onlineStatus(settings, people) === "confirmed"
          ? "La modifica è confermata subito, se c'è posto."
          : "Dopo la modifica il ristorante dovrà riconfermarla."}
      </p>

      <h3 className="mt-7 text-sm font-semibold uppercase tracking-[0.16em] text-ink/55">Persone</h3>
      <div className="mt-2.5 grid grid-cols-4 gap-2.5">
        {Array.from({ length: Math.min(8, max) }, (_, i) => i + 1).map((n) => (
          <Choice key={n} selected={people === n} onClick={() => pickPeople(n)} className="h-14 text-xl">
            {n}
          </Choice>
        ))}
      </div>
      {max > 8 && <MorePeople max={max} value={people} onPick={pickPeople} />}

      <h3 className="mt-7 text-sm font-semibold uppercase tracking-[0.16em] text-ink/55">Giorno</h3>
      <div className="mt-2.5">
        {onlyDates && <p className="mb-3 text-ink/60">La prenotazione del compleanno si può spostare solo in questi giorni.</p>}
        <Calendar settings={settings} today={today} value={date} onPick={pickDate} only={onlyDates} />
      </div>

      <h3 className="mt-7 text-sm font-semibold uppercase tracking-[0.16em] text-ink/55">Orario · {capitalize(formatDateLong(date))}</h3>
      <Slots
        avail={avail}
        loading={loading}
        time={time}
        onPick={setTime}
        onChangeDay={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        phone={settings.phone}
        hidePromo={!!onlyDates}
      />

      <label className="mt-7 block">
        <span className="text-sm font-semibold uppercase tracking-[0.16em] text-ink/55">Richieste particolari</span>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} rows={2} className="input input-paper mt-2.5 min-h-24 py-3" />
      </label>

      {losesPromo && (
        <p role="status" className="mt-6 border-l-2 border-ember bg-ember/10 px-4 py-3">
          Con il nuovo giorno o orario lo sconto {percentLabel(booking.promotion!.percent)} non vale più.
        </p>
      )}
      {nextPromo && !sameSlot && (
        <PromoNote title={`Sconto ${percentLabel(nextPromo.percent)} con il nuovo orario`} lines={[nextPromo.name, nextPromo.conditions]} />
      )}

      {error && <ErrorBox>{error}</ErrorBox>}

      <div className="mt-7 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => onClose()} className="btn btn-line">
          Lascia com&apos;era
        </button>
        <button type="button" onClick={save} disabled={saving || !time} className="btn btn-dark disabled:opacity-60">
          {saving ? "Invio…" : "Invia modifica"}
        </button>
      </div>
    </div>
  );
}
