import Link from "next/link";
import type { ReactNode } from "react";
import { CookiePreferencesButton } from "@/components/site/CookieConsent";
import { GOOGLE_TAGS, GTM_ID } from "@/lib/google-tag";
import type { Lang } from "@/lib/i18n";
import { LEGAL_PATH, legalLink, LegalHeading as H2, LegalLayout } from "./LegalLayout";

function Item({ name, duration, children }: { name: string; duration: string; children: ReactNode }) {
  return (
    <li className="border-t border-line py-4">
      <code className="break-words text-cream">{name}</code>
      <p className="mt-1">{children}</p>
      <p className="mt-1 text-[0.9375rem] text-cream/60">{duration}</p>
    </li>
  );
}

const GOOGLE_ADS_POLICY = "https://policies.google.com/technologies/ads";

/**
 * Cookie notice in both languages: keep them aligned, and with what the site really stores.
 * Da approvare: testi scritti da noi. Nomi e durate dei cookie Google vengono da fonti non di Google: da verificare.
 */
export function CookieNotice({ lang }: { lang: Lang }) {
  const googleLink = (text: string) => (
    <a href={GOOGLE_ADS_POLICY} target="_blank" rel="noopener" className={legalLink}>
      {text}
    </a>
  );

  if (lang === "en")
    return (
      <LegalLayout lang="en" kicker="Notice" title="Cookies" hrefs={LEGAL_PATH.cookie}>
        <p className="mt-6">
          This notice covers what the site stores on your device. For booking data, see the{" "}
          <Link href={LEGAL_PATH.privacy.en} className={legalLink}>
            privacy notice
          </Link>
          , which also lists who to contact and your rights.
        </p>

        <H2>Technical storage</H2>
        <p className="mt-3">These are needed for the site to work or to remember your choices, so they do not require consent.</p>
        <ul className="mt-4 border-b border-line">
          <Item name="lang" duration="Duration: 1 year">Cookie that remembers the language you chose with the IT · EN switch.</Item>
          {GOOGLE_TAGS && (
            <Item name="prometeo-cookie-consent" duration="Duration: 6 months, then we ask again">
              Stored only in your browser: remembers your cookie choice.
            </Item>
          )}
          <Item name="Booking form" duration="Duration: until you clear the site data">
            Stored only in your browser: your name, phone number and the links to your bookings, so you do not have to type them again.
          </Item>
        </ul>
        <p className="mt-4">Restaurant staff who log in to the management area also use a technical login cookie.</p>

        {GOOGLE_TAGS ? (
          <>
            <H2>Google advertising cookies</H2>
            <p className="mt-3">
              Only with your consent (art. 6.1.a GDPR), the site loads the Google Ads tag (Google Ireland Limited), for two purposes you can
              choose separately with &ldquo;Customise&rdquo;. Both are off until you choose.
            </p>
            <ul className="mt-4 border-b border-line">
              <Item name="_gcl_au, _gcl_aw" duration="On our domain. Duration: up to 90 days">
                <b className="font-semibold text-cream">Measurement:</b> understanding which bookings come from our ads.
              </Item>
              <Item name="IDE" duration="On Google's domains. Duration: up to 1 year">
                <b className="font-semibold text-cream">Personalised ads:</b> showing you our ads on other sites and apps.
              </Item>
            </ul>
            {GTM_ID && (
              <p className="mt-4">
                <b className="font-semibold text-cream">Google Tag Manager</b> (also Google Ireland Limited) is the tool we use to manage these
                tags. It loads only with your consent, on the same terms, and stores no cookies of its own.
              </p>
            )}
            <p className="mt-4">
              Google receives the pages you visit, technical data about your device and the fact that a booking was sent, never your name, phone
              number or notes. On personal links (bookings and birthday wishes) the tag sends nothing. Google may process this data outside the
              European Union and is responsible for it under {googleLink("its own policy")}.
            </p>

            <H2>Your choice</H2>
            <p className="mt-3">
              If you reject, close with the X or make no choice, the tag is not loaded and you can book in exactly the same way. You can change
              your mind at any time: withdrawal takes effect from that moment and deletes the cookies on our domain. Cookies on Google&apos;s
              domains are managed from your browser or Google settings.
            </p>
            <p className="mt-3">
              <CookiePreferencesButton className={`cursor-pointer ${legalLink}`} />
            </p>
          </>
        ) : (
          <p className="mt-6">The site uses no profiling, statistics or advertising cookies, so we do not ask for your consent.</p>
        )}

        <H2>Map</H2>
        <p className="mt-3">
          The map on the page is an image hosted by us (data © OpenStreetMap contributors). The &ldquo;Apri in Google Maps&rdquo; button takes you
          to Google&apos;s site, whose own cookie policy applies from that point.
        </p>
      </LegalLayout>
    );

  return (
    <LegalLayout lang="it" kicker="Informativa" title="Cookie" hrefs={LEGAL_PATH.cookie}>
      <p className="mt-6">
        Qui trovi cosa il sito salva sul tuo dispositivo. Per i dati delle prenotazioni vedi l&apos;
        <Link href={LEGAL_PATH.privacy.it} className={legalLink}>
          informativa privacy
        </Link>
        , dove trovi anche chi contattare e i tuoi diritti.
      </p>

      <H2>Strumenti tecnici</H2>
      <p className="mt-3">Servono al funzionamento del sito o a ricordare le tue scelte, quindi non richiedono il consenso.</p>
      <ul className="mt-4 border-b border-line">
        <Item name="lang" duration="Durata: 1 anno">Cookie che ricorda la lingua scelta con il selettore IT · EN.</Item>
        {GOOGLE_TAGS && (
          <Item name="prometeo-cookie-consent" duration="Durata: 6 mesi, poi te lo chiediamo di nuovo">
            Salvato solo nel tuo browser: ricorda la tua scelta sui cookie.
          </Item>
        )}
        <Item name="Modulo di prenotazione" duration="Durata: finché non svuoti i dati del sito">
          Salvato solo nel tuo browser: nome, numero di telefono e link alle tue prenotazioni, così non devi riscriverli.
        </Item>
      </ul>
      <p className="mt-4">Il personale del ristorante che accede all&apos;area di gestione usa anche un cookie tecnico di accesso.</p>

      {GOOGLE_TAGS ? (
        <>
          <H2>Cookie pubblicitari di Google</H2>
          <p className="mt-3">
            Solo con il tuo consenso (art. 6.1.a GDPR), il sito carica il tag di Google Ads (Google Ireland Limited), per due finalità che puoi
            scegliere separatamente con &laquo;Personalizza&raquo;. Sono entrambe disattivate finché non scegli.
          </p>
          <ul className="mt-4 border-b border-line">
            <Item name="_gcl_au, _gcl_aw" duration="Sul nostro dominio. Durata: fino a 90 giorni">
              <b className="font-semibold text-cream">Misurazione:</b> capire quali prenotazioni arrivano dai nostri annunci.
            </Item>
            <Item name="IDE" duration="Sui domini di Google. Durata: fino a 1 anno">
              <b className="font-semibold text-cream">Annunci personalizzati:</b> mostrarti i nostri annunci su altri siti e app.
            </Item>
          </ul>
          {GTM_ID && (
            <p className="mt-4">
              <b className="font-semibold text-cream">Google Tag Manager</b> (sempre Google Ireland Limited) è lo strumento con cui gestiamo questi
              tag. Si carica anch&apos;esso solo con il tuo consenso, alle stesse condizioni, e non salva cookie propri.
            </p>
          )}
          <p className="mt-4">
            Google riceve le pagine visitate, dati tecnici del tuo dispositivo e il fatto che è stata inviata una prenotazione, mai il tuo nome,
            il telefono o le note. Sulle pagine dei link personali (prenotazioni e auguri) il tag non invia nulla. Google può trattare questi
            dati anche fuori dall&apos;Unione europea e ne è responsabile secondo la {googleLink("propria informativa")}.
          </p>

          <H2>La tua scelta</H2>
          <p className="mt-3">
            Se rifiuti, chiudi con la X o non scegli, il tag non viene caricato e prenoti allo stesso modo. Puoi cambiare idea quando vuoi: la
            revoca vale da quel momento e cancella i cookie sul nostro dominio. Quelli sui domini di Google si gestiscono dalle impostazioni del
            browser o di Google.
          </p>
          <p className="mt-3">
            <CookiePreferencesButton className={`cursor-pointer ${legalLink}`} />
          </p>
        </>
      ) : (
        <p className="mt-6">Il sito non usa cookie di profilazione, statistiche o strumenti pubblicitari, quindi non ti chiediamo il consenso.</p>
      )}

      <H2>Mappa</H2>
      <p className="mt-3">
        La mappa nella pagina è un&apos;immagine ospitata da noi (dati © OpenStreetMap contributors). Il pulsante &laquo;Apri in Google Maps&raquo;
        ti porta sul sito di Google, che da quel momento applica la propria informativa sui cookie.
      </p>
    </LegalLayout>
  );
}
