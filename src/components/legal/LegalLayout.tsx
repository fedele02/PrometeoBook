import type { ReactNode } from "react";
import { LangSwitch } from "@/components/menu/LangSwitch";
import type { Lang } from "@/lib/i18n";

export const LEGAL_PATH = {
  privacy: { it: "/privacy", en: "/en/privacy" },
  cookie: { it: "/cookie", en: "/en/cookie" },
  terms: { it: "/condizioni-prenotazione", en: "/en/booking-terms" },
} satisfies Record<string, Record<Lang, string>>;

const LANGUAGE_LABEL: Record<Lang, string> = { it: "Lingua dell'informativa", en: "Language of this notice" };

/** Shell of the privacy and cookie notices: same reading column, with the IT · EN switch under the title. */
export function LegalLayout({
  lang,
  kicker,
  title,
  hrefs,
  children,
}: {
  lang: Lang;
  kicker: string;
  title: string;
  hrefs: Record<Lang, string>;
  children: ReactNode;
}) {
  return (
    <article lang={lang} className="mx-auto max-w-2xl px-6 pb-28 pt-32 text-[1.02rem] leading-relaxed text-cream/80 md:pt-40">
      <p className="label text-gold">{kicker}</p>
      <h1 className="font-display mt-4 text-[2.2rem] leading-tight text-cream">{title}</h1>
      <LangSwitch lang={lang} hrefs={hrefs} label={LANGUAGE_LABEL[lang]} className="-ml-2.5 mt-3 !justify-start" />
      {children}
    </article>
  );
}

export function LegalHeading({ children }: { children: ReactNode }) {
  return <h2 className="font-display mt-10 text-xl tracking-[0.06em] text-gold-light">{children}</h2>;
}

export const legalLink = "underline underline-offset-4 hover:text-gold";
