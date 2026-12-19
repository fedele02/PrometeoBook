import Link from "next/link";
import { getPublicContent } from "@/lib/data";
import { GOOGLE_TAGS } from "@/lib/google-tag";
import type { Lang } from "@/lib/i18n";
import { LEGAL_PATH, legalLink, LegalHeading as H2, LegalLayout } from "./LegalLayout";

/**
 * GDPR notice for the booking form, in both languages: keep them aligned.
 * Da approvare: testi scritti da noi sulla base di cosa fa il sito; manca la ragione sociale.
 */
export async function PrivacyNotice({ lang }: { lang: Lang }) {
  const { settings: s } = await getPublicContent();
  const contacts = (
    <>
      {s.name} {s.subtitle}, {s.address}, {s.city}
      {s.vatNumber && <> · {lang === "it" ? "P.IVA" : "VAT no."} {s.vatNumber}</>}
      {s.email && <> · {s.email}</>}
      {s.phone && <> · {s.phone}</>}.
    </>
  );
  const cookieLink = (
    <Link href={LEGAL_PATH.cookie[lang]} className={legalLink}>
      {lang === "it" ? "informativa sui cookie" : "cookie notice"}
    </Link>
  );

  if (lang === "en")
    return (
      <LegalLayout lang="en" kicker="Notice" title="Privacy and bookings" hrefs={LEGAL_PATH.privacy}>
        <H2>Data controller</H2>
        <p className="mt-3">{contacts}</p>

        <H2>What data we collect</H2>
        <p className="mt-3">
          When you book a table you give us your name, phone number, date, time, number of guests and any notes (allergies, for example) and,
          only if you choose to, the day and month of your birthday (see below).{" "}
          {GOOGLE_TAGS
            ? "This data is never shared with Google."
            : "We do not use profiling cookies or advertising tracking tools."}{" "}
          Cookies are explained in the {cookieLink}.
        </p>

        <H2>Why we use it</H2>
        <p className="mt-3">
          Solely to manage your booking and, where necessary, to contact you to confirm or change it (art. 6.1.b GDPR). Information about
          allergies and intolerances is used only to prepare safe dishes for you.
        </p>

        <H2>WhatsApp messages</H2>
        <p className="mt-3">
          Messages about your booking (request received, confirmation, any refusal or cancellation) reach you on WhatsApp at the number you
          gave us. To send them automatically we use Meta&apos;s WhatsApp Business platform through the provider YCloud, which processes on our
          behalf only the data needed for the message (name, number, day, time and guests) and keeps the message history for up to 6 months.
          If you prefer not to receive them, write to us or call us.
        </p>

        <H2>Birthday wishes (optional)</H2>
        <p className="mt-3">
          In the booking form you may, if you wish, give us the day and month of your birthday (never the year) and tick a separate box to
          receive our birthday wishes on WhatsApp with a reserved offer. This is a promotional purpose, separate from the booking: we process
          it only with your consent (art. 6.1.a GDPR), which is not needed to book. We keep your name, number, day and month, the text of the
          consent and the date you gave it. The message contains a personal link to book around your birthday: it only tells us that the
          booking made with that link is for your birthday.
        </p>
        <p className="mt-3">
          You can withdraw your consent at any time by replying STOP to one of our messages, writing to us or calling us: the date is deleted
          immediately. If you do not book again with the box ticked, we delete it after 24 months anyway. In this case too, messages go through
          Meta (WhatsApp Business) via YCloud.
        </p>

        <H2>Payments with Stripe</H2>
        <p className="mt-3">
          For events with a deposit we also collect your email, for the confirmation and the receipt, and we keep the amount paid, the date
          and time you accepted the terms, and the payment reference. Payments are processed by Stripe Payments Europe, Ltd. (Ireland), which
          handles card data as an independent controller under its own privacy notice (stripe.com/privacy); our website never receives or
          stores card details. Stripe may transfer data to the United States with the safeguards required by the GDPR (EU-US Data Privacy
          Framework adequacy decision and standard contractual clauses). Legal basis: performance of the contract (art. 6(1)(b) GDPR) and
          legal obligations, including tax obligations (art. 6(1)(c)). We keep these data for as long as needed to manage the booking and
          then for as long as needed to defend our rights (ordinary limitation period, art. 2946 of the Italian Civil Code) and, for accounting records, the 10 years required by art. 2220 of the Italian Civil Code.
        </p>

        <H2>How long we keep it</H2>
        <p className="mt-3">Booking data is kept for as long as needed to run the service and is then deleted.</p>

        <H2>Your rights</H2>
        <p className="mt-3">
          You can ask at any time to access, correct or delete your data by contacting us at the details above. You also have the right to
          lodge a complaint with the Italian Data Protection Authority (Garante per la protezione dei dati personali).
        </p>
      </LegalLayout>
    );

  return (
    <LegalLayout lang="it" kicker="Informativa" title="Privacy e prenotazioni" hrefs={LEGAL_PATH.privacy}>
      <H2>Titolare del trattamento</H2>
      <p className="mt-3">{contacts}</p>

      <H2>Quali dati raccogliamo</H2>
      <p className="mt-3">
        Quando prenoti un tavolo ci comunichi nome, numero di telefono, data, orario, numero di persone ed eventuali note (ad esempio allergie)
        e, solo se lo scegli, giorno e mese del tuo compleanno (vedi sotto).{" "}
        {GOOGLE_TAGS
          ? "Questi dati non vengono mai comunicati a Google."
          : "Non usiamo cookie di profilazione né strumenti di tracciamento pubblicitario."}{" "}
        Per i cookie vedi l&apos;{cookieLink}.
      </p>

      <H2>Perché li usiamo</H2>
      <p className="mt-3">
        Esclusivamente per gestire la tua prenotazione e, se necessario, contattarti per confermarla o modificarla (art. 6.1.b GDPR). Le
        informazioni su allergie e intolleranze servono solo a prepararti piatti sicuri.
      </p>

      <H2>Messaggi su WhatsApp</H2>
      <p className="mt-3">
        Le comunicazioni sulla tua prenotazione (richiesta ricevuta, conferma, eventuale rifiuto o annullamento) ti arrivano su WhatsApp al
        numero che ci hai indicato. Per inviarle in automatico usiamo la piattaforma WhatsApp Business di Meta tramite il fornitore YCloud,
        che tratta per nostro conto solo i dati necessari al messaggio (nome, numero, giorno, ora e persone) e conserva lo storico dei
        messaggi per un massimo di 6 mesi. Se preferisci non riceverli, scrivici o chiamaci.
      </p>

      <H2>Auguri di compleanno (facoltativo)</H2>
      <p className="mt-3">
        Nel modulo di prenotazione puoi indicarci, se vuoi, il giorno e il mese del tuo compleanno (mai l&apos;anno) e spuntare una casella
        apposita per ricevere su WhatsApp i nostri auguri con un&apos;offerta riservata. È una finalità promozionale, distinta dalla
        prenotazione: la trattiamo solo con il tuo consenso (art. 6.1.a GDPR), che non serve per prenotare. Conserviamo nome, numero,
        giorno e mese, il testo del consenso e la data in cui l&apos;hai dato. Il messaggio contiene un link personale per prenotare
        intorno al compleanno: ci dice solo che la prenotazione fatta con quel link è per il tuo compleanno.
      </p>
      <p className="mt-3">
        Puoi ritirare il consenso quando vuoi rispondendo STOP a un nostro messaggio, scrivendoci o chiamandoci: la data viene cancellata
        subito. Se non prenoti di nuovo con la casella spuntata, la cancelliamo comunque dopo 24 mesi. I messaggi passano anche in questo
        caso da Meta (WhatsApp Business) tramite YCloud.
      </p>

      <H2>Pagamenti con Stripe</H2>
      <p className="mt-3">
        Per gli eventi con caparra raccogliamo anche la tua email, per la conferma e la ricevuta, e conserviamo l&apos;importo pagato, la
        data e l&apos;ora in cui hai accettato le condizioni e il riferimento del pagamento. Il pagamento è gestito da Stripe Payments
        Europe, Ltd. (Irlanda), che tratta i dati della carta come titolare autonomo secondo la propria informativa (stripe.com/it/privacy);
        il nostro sito non riceve né conserva i dati della carta. Stripe può trasferire dati negli Stati Uniti con le garanzie previste dal
        GDPR (decisione di adeguatezza EU-US Data Privacy Framework e clausole contrattuali standard). Base giuridica: esecuzione del
        contratto (art. 6.1.b GDPR) e obblighi di legge, anche fiscali (art. 6.1.c). Conserviamo questi dati per il tempo necessario a
        gestire la prenotazione e poi per il tempo necessario a tutelare i nostri diritti (prescrizione ordinaria, art. 2946 c.c.) e, per i documenti contabili, per i 10 anni previsti dall&apos;art. 2220 c.c.
      </p>

      <H2>Per quanto tempo</H2>
      <p className="mt-3">I dati delle prenotazioni vengono conservati per il tempo necessario alla gestione del servizio e poi cancellati.</p>

      <H2>I tuoi diritti</H2>
      <p className="mt-3">
        Puoi chiedere in qualsiasi momento di accedere ai tuoi dati, correggerli o cancellarli contattandoci ai recapiti indicati sopra. Hai
        inoltre diritto di proporre reclamo al Garante per la protezione dei dati personali.
      </p>
    </LegalLayout>
  );
}
