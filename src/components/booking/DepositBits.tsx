import type { DepositTerms } from "@/lib/deposit";

/*
 * The caparra confirmatoria as the guest reads it: the amounts, then every condition in plain sight
 * (never small print), the Italian text first and the English one a tap away.
 */

function Terms({ t, lang }: { t: DepositTerms; lang: "it" | "en" }) {
  return (
    <div lang={lang}>
      <dl className="divide-y divide-ink/10 border-y border-ink/15">
        {t.rows.map((r) => (
          <div key={r.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5">
            <dt className={r.strong ? "font-semibold text-ink" : "text-ink/70"}>{r.label}</dt>
            <dd className={`ml-auto text-right ${r.strong ? "text-[1.2rem] font-bold text-ink" : "font-semibold"}`}>{r.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-3 space-y-2">
        {t.lines.map((l, i) => {
          // the first condition says the caparra is not a surcharge: its opening words must stand out
          const cut = i === 0 ? l.indexOf(":") : -1;
          return (
            <li key={l} className="flex gap-2.5 leading-snug text-ink/85">
              <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-gold-deep" aria-hidden />
              {cut > 0 ? (
                <span>
                  <strong className="font-semibold text-ink underline decoration-gold-deep decoration-2 underline-offset-4">{l.slice(0, cut + 1)}</strong>
                  {l.slice(cut + 1)}
                </span>
              ) : (
                <span>{l}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The amounts and the conditions of the caparra, in Italian with the English version below. */
export function DepositSummary({ it, en, className = "" }: { it: DepositTerms; en: DepositTerms; className?: string }) {
  return (
    <section aria-labelledby="deposit-title" className={`border-l-2 border-gold-deep bg-paper px-4 py-4 ${className}`}>
      <h3 id="deposit-title" className="text-[1.1rem] font-semibold">
        {it.title}
      </h3>
      <div className="mt-3">
        <Terms t={it} lang="it" />
      </div>
      <details className="group mt-4 border-t border-ink/15 pt-3">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-ink/80 [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="inline-block transition group-open:rotate-90">›</span> In English · {en.title}
        </summary>
        <div className="mt-2">
          <Terms t={en} lang="en" />
        </div>
      </details>
    </section>
  );
}
