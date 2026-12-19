import { getPublicContent } from "@/lib/data";
import type { Lang } from "@/lib/i18n";
import { bookingTerms, TERMS_PATH } from "@/lib/legal/booking-terms";
import { LegalHeading as H2, LegalLayout } from "./LegalLayout";
import { PrintButton } from "./PrintButton";

/** The booking terms of the events with a caparra, rendered from the versioned text in lib/legal. */
export async function TermsNotice({ lang }: { lang: Lang }) {
  const { settings } = await getPublicContent();
  const t = bookingTerms(lang, settings);
  return (
    <LegalLayout lang={lang} kicker={lang === "it" ? "Condizioni" : "Terms"} title={t.title} hrefs={TERMS_PATH}>
      <p className="mt-4 text-sm text-muted">
        {lang === "it" ? `Versione ${t.version} · in vigore dal ${t.since}` : `Version ${t.version} · effective from ${t.since}`}
      </p>
      {t.sections.map((s) => (
        <section key={s.n}>
          <H2>
            {s.n}. {s.title}
          </H2>
          {s.paras.map((p, i) => (
            <p key={i} className="mt-3">
              {p}
            </p>
          ))}
        </section>
      ))}
      <PrintButton label={lang === "it" ? "Stampa le condizioni" : "Print the terms"} />
    </LegalLayout>
  );
}
