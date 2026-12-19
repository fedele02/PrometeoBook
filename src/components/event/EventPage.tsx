import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicContent } from "@/lib/data";
import { depositAmounts, money, needsDeposit } from "@/lib/deposit";
import { eventPeriodLabel } from "@/lib/event";
import { TERMS_PATH } from "@/lib/legal/booking-terms";
import { isStripeEnabled } from "@/lib/payments";
import { telHref } from "@/lib/site";
import type { EventSettings } from "@/lib/types";
import { Ornament } from "@/components/Logo";
import { dayName, EVENT_TEXT, eventHref, eventLimited, eventPrice, type EventLang } from "./eventText";
import { EventActions, EventPosterZoom } from "./EventPageParts";

/** The event of a page address: switched on and with a poster, otherwise there is no page. */
async function findEvent(slug: string) {
  const { settings } = await getPublicContent();
  const event = settings.events.find((e) => e.slug === slug && e.enabled && e.image_url !== "");
  return event ? { event, settings } : null;
}

export async function eventMetadata(slug: string, lang: EventLang): Promise<Metadata> {
  const found = await findEvent(slug);
  if (!found) return { title: EVENT_TEXT[lang].label, robots: { index: false } };
  const { event } = found;
  const description = event.details || eventPeriodLabel(event, lang);
  return {
    title: event.title || EVENT_TEXT[lang].label,
    description,
    alternates: { languages: { it: eventHref(slug, "it"), en: eventHref(slug, "en") } },
    openGraph: { title: event.title || undefined, description, images: [{ url: event.image_url }], locale: lang === "en" ? "en_GB" : "it_IT" },
  };
}

/** /eventi/<slug> and /en/eventi/<slug>: poster, evenings, service, price, the written menu and the booking button. */
export async function EventPage({ slug, lang }: { slug: string; lang: EventLang }) {
  const found = await findEvent(slug);
  if (!found) notFound();
  const { event, settings } = found;
  const t = EVENT_TEXT[lang];
  const price = eventPrice(event);
  const menu = (lang === "en" ? event.menu_en : event.menu_it).trim();

  return (
    <div lang={lang} className="bg-ink px-6 pb-32 pt-32 md:px-10 md:pb-24 md:pt-44">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-16">
        <div className="md:sticky md:top-[calc(var(--header-h,4rem)+1.5rem)] md:self-start">
          <EventPosterZoom event={event} lang={lang} />
        </div>

        <div className="min-w-0">
          <p className="label text-[0.7rem] text-gold">{t.label}</p>
          {event.title && <h1 className="caps mt-3 break-words text-[2.4rem] leading-[1.05] text-cream md:text-[3.6rem]">{event.title}</h1>}
          <Ornament className="mt-5" />
          {event.details && <p className="mt-5 text-[1.08rem] leading-snug text-cream/80">{event.details}</p>}

          <dl className="mt-7 grid gap-5 border-y border-line py-6">
            <div>
              <dt className="label text-[0.68rem] text-gold">{t.when}</dt>
              <dd className="mt-2">
                <ul className="space-y-1 text-[1.05rem] text-cream">
                  {event.dates.map((d) => (
                    <li key={d}>{dayName(d, lang)}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="label text-[0.68rem] text-gold">{t.service}</dt>
              <dd className="mt-2 text-[1.05rem] text-cream">{t.services[event.service]}</dd>
            </div>
            {price && (
              <div>
                <dt className="label text-[0.68rem] text-gold">{t.price}</dt>
                <dd className="mt-2 text-[1.05rem] text-cream">
                  {lang === "en" ? `${money(Math.round(event.price * 100), "en")} ${t.perPerson} · VAT included` : `${price} ${t.perPerson} · IVA inclusa`}
                </dd>
              </div>
            )}
          </dl>

          {needsDeposit(event) && <DepositNote event={event} lang={lang} phone={isStripeEnabled() ? "" : settings.phone} />}

          {eventLimited(event) && (
            <p className="mt-6 border border-gold/50 px-4 py-3 text-[0.95rem] leading-snug text-cream">
              <span className="label mr-2 text-[0.68rem] text-gold">{t.limited}</span>
              {t.limitedNote}
            </p>
          )}

          {menu && (
            <section className="mt-10" aria-labelledby="event-menu">
              <h2 id="event-menu" className="caps text-[1.6rem] text-gold md:text-[2rem]">
                {t.menu}
              </h2>
              {/* the lines exactly as written in Gestione */}
              <p className="mt-4 whitespace-pre-line break-words font-serif text-[1.15rem] leading-relaxed text-cream/90">{menu}</p>
            </section>
          )}

          <EventActions event={event} lang={lang} bookingEnabled={settings.booking.enabled} />

          <Link href={lang === "en" ? "/en/menu" : "/menu"} className="link-arrow mt-10 text-gold">
            {lang === "en" ? "The menu" : "Il menu"}
          </Link>
        </div>
      </div>
    </div>
  );
}

/** "Non è un costo in più": bold, gold underline, so nobody reads the caparra as a surcharge. */
const NOT_EXTRA = "font-semibold text-cream underline decoration-gold decoration-2 underline-offset-4";

/**
 * The caparra of the event, before the guest starts booking (the full conditions come before paying).
 * `phone`: online payments are not set up, the event is booked by calling.
 */
function DepositNote({ event, lang, phone }: { event: EventSettings; lang: EventLang; phone: string }) {
  const one = money(depositAmounts(event, 1).deposit_cents, lang);
  const days = event.refund_days;
  return (
    <div className="mt-6 border-l-2 border-gold px-4 py-3 text-[0.98rem] leading-snug text-cream/90">
      <p className="label text-[0.68rem] text-gold">{lang === "en" ? "Confirmation deposit" : "Caparra confirmatoria"}</p>
      {lang === "en" ? (
        <>
          <p className="mt-2">
            To book, you pay a {event.deposit_percent}% deposit online ({one} per person).
          </p>
          {/* the point guests must not miss, in plain sight */}
          <p className="mt-2">
            <strong className={NOT_EXTRA}>It is not an extra charge:</strong> when you pay the bill at the end of your meal, we take it off, so
            you only pay the rest.
          </p>
          <p className="mt-2">
            Cancel up to {days} {days === 1 ? "day" : "days"} before the evening and it is refunded; after that, or if you do not show up, it is
            kept by the restaurant.
          </p>
        </>
      ) : (
        <>
          <p className="mt-2">
            Per prenotare si versa online una caparra del {event.deposit_percent}% ({one} a persona).
          </p>
          {/* the point guests must not miss, in plain sight */}
          <p className="mt-2">
            <strong className={NOT_EXTRA}>Non è un costo in più:</strong> quando a fine pasto paghi il conto al ristorante, la caparra viene
            scalata e paghi solo il resto.
          </p>
          <p className="mt-2">
            Se disdici fino a {days} {days === 1 ? "giorno" : "giorni"} prima della serata ti viene rimborsata; dopo, o se non ti presenti, resta
            al ristorante.
          </p>
        </>
      )}
      <p className="mt-2">
        <Link href={TERMS_PATH[lang]} className="text-gold underline underline-offset-4">
          {lang === "en" ? "Booking terms" : "Condizioni di prenotazione"}
        </Link>
      </p>
      {phone && (
        <p className="mt-2 font-semibold text-cream">
          {lang === "en" ? "To book this event, call us: " : "Per prenotare questo evento chiamaci: "}
          <a href={telHref(phone)} className="whitespace-nowrap text-gold underline underline-offset-4">
            {phone}
          </a>
        </p>
      )}
    </div>
  );
}
