import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicContent } from "@/lib/data";
import { eventPeriodLabel } from "@/lib/event";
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
                  {price} {t.perPerson}
                </dd>
              </div>
            )}
          </dl>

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
