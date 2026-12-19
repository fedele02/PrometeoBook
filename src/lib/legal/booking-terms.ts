import type { Settings } from "../types";

/*
 * Booking terms of the events with a caparra confirmatoria, in Italian and English.
 * TEXT TO BE APPROVED by a lawyer before the real site uses it (MILESTONE_CAPARRA_CONDIZIONI.md):
 * written by us on Italian law (Codice civile artt. 1341–1342, 1385, 1463; Codice del Consumo
 * artt. 33, 49, 51, 59, 66-bis; D.Lgs. 70/2003 art. 7).
 *
 * Never edit a published version in place: change TERMS_VERSION (and TERMS_SINCE), so every booking
 * keeps pointing to the text its guest accepted (payment.terms_version, booking_consents.text_hash).
 */

export const TERMS_VERSION = "1";
/** "YYYY-MM-DD": the day this version was published */
export const TERMS_SINCE = "2026-12-20";

export const TERMS_PATH = { it: "/condizioni-prenotazione", en: "/en/booking-terms" } as const;

export type TermsLang = "it" | "en";
export type TermsSection = { n: string; title: string; paras: string[] };
export type BookingTerms = { title: string; version: string; since: string; sections: TermsSection[] };

/** Who the guest contracts with: from Gestione → Locale e orari; a missing field says so instead of inventing it. */
function seller(s: Settings, lang: TermsLang) {
  const missing = lang === "it" ? "[da completare]" : "[to be completed]";
  return {
    name: s.legalName.trim() || missing,
    address: [s.address, s.city].filter(Boolean).join(", "),
    vat: s.vatNumber.trim() || missing,
    rea: s.rea.trim() || missing,
    email: s.email.trim() || "prometeofinedining@gmail.com",
    phone: (s.phone || s.phone2).trim() || missing,
  };
}

/**
 * 11.4: what happens without an answer, as set in Gestione (Settings.eventChange). Written from the
 * settings so the terms always say what the site really does; the acceptance log hashes the text.
 */
function ifNoChoice(lang: TermsLang, s: Settings) {
  const { forceMajeure, restaurant, deadlineHours: h } = s.eventChange;
  if (lang === "en") {
    const what = (d: "stay" | "refund") =>
      d === "stay" ? "the booking remains valid for the new date and, if you do not show up, section 7 applies" : "the deposit is refunded in full and the booking is cancelled";
    const rule = forceMajeure === restaurant ? `If you have not chosen by then, ${what(forceMajeure)}.` : `If you have not chosen by then: in the case of 11.1, ${what(forceMajeure)}; in the case of 11.2, ${what(restaurant)}.`;
    return `11.4 If you do not choose. You can choose up to ${h} hours before the start of the new evening. ${rule}`;
  }
  const what = (d: "stay" | "refund") =>
    d === "stay" ? "la prenotazione resta valida per la nuova data e, se non ti presenti, si applica il punto 7" : "la caparra ti viene rimborsata per intero e la prenotazione è annullata";
  const rule = forceMajeure === restaurant ? `Se non scegli entro quel momento, ${what(forceMajeure)}.` : `Se non scegli entro quel momento: nel caso del punto 11.1, ${what(forceMajeure)}; nel caso del punto 11.2, ${what(restaurant)}.`;
  return `11.4 Se non scegli. Puoi scegliere fino a ${h} ore prima dell'inizio della nuova serata. ${rule}`;
}

const sinceLong = (lang: TermsLang) =>
  new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${TERMS_SINCE}T00:00:00Z`));

export function bookingTerms(lang: TermsLang, s: Settings): BookingTerms {
  const v = seller(s, lang);
  if (lang === "en") {
    return {
      title: "Booking terms for events with a confirmation deposit",
      version: TERMS_VERSION,
      since: sinceLong("en"),
      sections: [
        { n: "1", title: "Who we are", paras: [`The service is provided by ${v.name}, ${v.address}, Italy, VAT no. ${v.vat}, REA ${v.rea}, email ${v.email}, phone ${v.phone} ("the Restaurant").`] },
        { n: "2", title: "Scope", paras: ["These terms govern online bookings of fixed-price menu evenings (\"events\") for which the Restaurant asks for a deposit. Regular table bookings involve no online payment."] },
        {
          n: "3",
          title: "Price and deposit",
          paras: [
            "The menu price is per person, VAT included. To book, you pay a confirmation deposit (caparra confirmatoria, art. 1385 of the Italian Civil Code) equal to the percentage of the menu price shown for the event, multiplied by the number of guests.",
            "Payment is made by card, Apple Pay or Google Pay through Stripe; the Restaurant's website never receives or stores your card details. Payment fees are paid by the Restaurant: you pay nothing more than the deposit.",
          ],
        },
        {
          n: "4",
          title: "Conclusion of the contract",
          paras: [
            "Your booking is confirmed only once the deposit payment has gone through. While you pay, the seats are held for 30 minutes: if the payment is not completed, the booking lapses and nothing is charged.",
            "You are responsible for the accuracy of the phone number and email you provide, which are used to confirm and manage your booking.",
          ],
        },
        {
          n: "5",
          title: "The deposit at the restaurant",
          paras: [
            "The deposit is not an extra charge: when you pay the bill at the end of your meal, it is deducted from the amount due. Items not included in the menu (for example extra drinks) are paid separately.",
            "The tax receipt is issued by the Restaurant in accordance with the law; Stripe's receipt is not a tax document.",
          ],
        },
        {
          n: "6",
          title: "Cancellation by you",
          paras: [
            "You can cancel from your booking page or by contacting the Restaurant.",
            "a) If you cancel by 11:59 pm (Italian time) on the day shown in your booking summary, the deposit is refunded in full to the same payment method. The time it takes to reach you depends on your bank, usually 5–10 business days.",
            "b) If you cancel after that deadline, the deposit is kept by the Restaurant (art. 1385(2) of the Italian Civil Code or, in any case, as the price of the late cancellation, art. 1386 of the Italian Civil Code).",
          ],
        },
        { n: "7", title: "No-show", paras: ["If you do not show up, the deposit is kept by the Restaurant."] },
        {
          n: "8",
          title: "Fewer or more guests",
          paras: [
            "If fewer guests come than booked, the deposit is not refunded for the missing guests: the whole amount paid is deducted from the bill. If the deposit exceeds the final bill, the excess is kept, as it corresponds to seats held and not used; in any case the amount kept never exceeds the part of the deposit for the missing guests.",
            "If more guests come, the extra seats are subject to availability and are paid at the restaurant at the menu price.",
          ],
        },
        { n: "9", title: "Changes", paras: ["Date, time and number of guests cannot be changed online: contact the Restaurant, which will accommodate changes where possible."] },
        {
          n: "10",
          title: "Right of withdrawal",
          paras: ["As this is a restaurant service to be provided on a specific date, the right of withdrawal for distance contracts does not apply (art. 59(1)(n) of the Italian Consumer Code). The cancellation rules in section 6 apply."],
        },
        {
          n: "11",
          title: "Cancellation or rescheduling by the Restaurant",
          paras: [
            "11.1 Causes beyond the Restaurant's control. If the evening cannot take place due to force majeure or other causes not attributable to the Restaurant (for example orders of the authorities, weather events or natural disasters, serious and sudden equipment failures, sudden illness or bereavement of essential staff), the Restaurant may cancel it or offer you a new date for the same service, within 30 days of the original date.",
            "11.2 The Restaurant's choice. If the Restaurant cancels or reschedules the evening by its own choice, it may offer you a new date on the same terms as in 11.1.",
            `11.3 Your options. In both cases you can choose, on your booking page, either to accept the new date (the deposit remains valid for the new evening and these terms apply, with the cancellation deadline recalculated on the new date) or to receive a full refund of the deposit. In the case of 11.2 only, you are also entitled, as an alternative, to receive double the deposit paid (art. 1385(2) of the Italian Civil Code) by requesting it at ${v.email}. By choosing the new date or the refund on your booking page, you accept that solution as final and will have no further claim for the cancellation or rescheduling.`,
            ifNoChoice("en", s),
            "11.5 Cancellation without a new date. If the Restaurant cancels without offering a new date, the deposit is refunded in full without you having to ask.",
          ],
        },
        {
          n: "12",
          title: "Complaints and out-of-court settlement",
          paras: [
            `For any complaint write to ${v.email}: we will reply as soon as possible.`,
            "If a complaint is not resolved, you can also turn to an alternative dispute resolution (ADR) body for consumer disputes (art. 141 and following of the Italian Consumer Code); the Restaurant will consider taking part case by case.",
          ],
        },
        {
          n: "13",
          title: "Governing law and jurisdiction",
          paras: ["The contract is governed by Italian law. Disputes fall within the jurisdiction of the court of the consumer's place of residence or domicile (art. 66-bis of the Italian Consumer Code). Your statutory rights as a consumer are not affected."],
        },
        { n: "14", title: "Language", paras: ["These terms are available in Italian and English; in case of differences the Italian text prevails."] },
        {
          n: "15",
          title: "How the booking is made online and where it is kept",
          paras: [
            "You choose the guests, the evening and the time, enter your details and see a summary with the menu price and the deposit. Until you press the pay button you can go back and correct any data; the payment is then made on Stripe's page.",
            "The contract is stored by the Restaurant. You can see it at any time on your booking page, together with the terms you accepted, and you receive it by e-mail with the full text of these terms.",
          ],
        },
      ],
    };
  }
  return {
    title: "Condizioni di prenotazione degli eventi con caparra confirmatoria",
    version: TERMS_VERSION,
    since: sinceLong("it"),
    sections: [
      { n: "1", title: "Chi siamo", paras: [`Il servizio è fornito da ${v.name}, con sede in ${v.address}, P.IVA ${v.vat}, REA ${v.rea}, email ${v.email}, telefono ${v.phone} (di seguito "il Ristorante").`] },
      { n: "2", title: "Oggetto", paras: ["Queste condizioni regolano la prenotazione online delle serate a menù a prezzo fisso (\"eventi\") per cui il Ristorante chiede una caparra. Le prenotazioni dei tavoli normali non prevedono pagamenti online."] },
      {
        n: "3",
        title: "Prezzo e caparra",
        paras: [
          "Il prezzo del menù è indicato a persona, IVA inclusa. Per prenotare si versa una caparra confirmatoria ai sensi dell'art. 1385 del Codice civile, pari alla percentuale del prezzo del menù indicata nell'evento, moltiplicata per il numero di persone.",
          "Il pagamento avviene con carta, Apple Pay o Google Pay tramite Stripe; il sito del Ristorante non riceve né conserva i dati della carta. Le commissioni del pagamento sono a carico del Ristorante: non paghi nulla in più della caparra.",
        ],
      },
      {
        n: "4",
        title: "Conclusione del contratto",
        paras: [
          "La prenotazione è confermata solo quando il pagamento della caparra va a buon fine. Durante il pagamento i posti restano riservati per 30 minuti: se il pagamento non si completa, la prenotazione decade senza alcun addebito.",
          "Il numero di telefono e l'email che indichi servono per la conferma e per le comunicazioni sulla prenotazione: sei responsabile della loro correttezza.",
        ],
      },
      {
        n: "5",
        title: "La caparra al ristorante",
        paras: [
          "La caparra non è un costo aggiuntivo: al momento del pagamento del conto, a fine pasto, viene detratta dall'importo dovuto. Le consumazioni non comprese nel menù (ad esempio bevande extra) si pagano a parte.",
          "Il documento fiscale è emesso dal Ristorante secondo la normativa vigente; la ricevuta di Stripe non è un documento fiscale.",
        ],
      },
      {
        n: "6",
        title: "Disdetta da parte tua",
        paras: [
          "Puoi disdire dalla pagina della tua prenotazione o contattando il Ristorante.",
          "a) Se disdici entro le 23:59 (ora italiana) del giorno indicato nel riepilogo della prenotazione, la caparra ti viene rimborsata per intero, sullo stesso metodo di pagamento. L'accredito dipende dalla tua banca e di solito richiede 5–10 giorni lavorativi.",
          "b) Se disdici dopo quel termine, la caparra è trattenuta dal Ristorante (art. 1385, comma 2, c.c. o, comunque, come corrispettivo del recesso tardivo, art. 1386 c.c.).",
        ],
      },
      { n: "7", title: "Mancata presentazione", paras: ["Se non ti presenti, la caparra è trattenuta dal Ristorante."] },
      {
        n: "8",
        title: "Persone in meno o in più",
        paras: [
          "Se vieni con meno persone di quelle prenotate, la caparra non viene rimborsata per le persone assenti: l'intero importo versato viene detratto dal conto. Se la caparra supera il conto finale, la parte eccedente è trattenuta, perché corrisponde ai posti riservati e non utilizzati; in ogni caso la parte trattenuta non supera la caparra relativa alle persone assenti.",
          "Se vieni con più persone, i posti aggiuntivi sono soggetti a disponibilità e si pagano al Ristorante al prezzo del menù.",
        ],
      },
      { n: "9", title: "Modifiche", paras: ["Data, orario e numero di persone non si modificano online: per qualsiasi modifica contatta il Ristorante, che la accetterà se possibile."] },
      {
        n: "10",
        title: "Diritto di recesso",
        paras: ["Trattandosi di un servizio di ristorazione da prestare in una data specifica, il diritto di recesso previsto per i contratti a distanza non si applica (art. 59, comma 1, lett. n, del Codice del Consumo). Valgono le regole di disdetta del punto 6."],
      },
      {
        n: "11",
        title: "Annullamento o spostamento della serata da parte del Ristorante",
        paras: [
          "11.1 Cause non imputabili al Ristorante. Se la serata non può svolgersi per cause di forza maggiore o comunque non imputabili al Ristorante (ad esempio provvedimenti delle autorità, eventi atmosferici o calamità, guasti gravi e improvvisi agli impianti, malattia improvvisa o lutto del personale indispensabile), il Ristorante può annullarla oppure proporti una nuova data per lo stesso servizio, entro 30 giorni dalla data originale.",
          "11.2 Scelta del Ristorante. Se il Ristorante annulla o sposta la serata per una propria scelta, può proporti una nuova data alle stesse condizioni del punto 11.1.",
          `11.3 Le tue possibilità. In entrambi i casi puoi scegliere, dalla pagina della tua prenotazione, se accettare la nuova data (la caparra resta valida per la nuova serata e si applicano queste condizioni, con il termine di disdetta ricalcolato sulla nuova data) oppure ottenere il rimborso integrale della caparra. Nel solo caso del punto 11.2 hai inoltre diritto, in alternativa, a ottenere il doppio della caparra versata (art. 1385, comma 2, c.c.), richiedendolo a ${v.email}. Scegliendo la nuova data o il rimborso dalla pagina della prenotazione, accetti quella soluzione come definitiva e non avrai altro da richiedere per l'annullamento o lo spostamento.`,
          ifNoChoice("it", s),
          "11.5 Annullamento senza nuova data. Se il Ristorante annulla senza proporre una nuova data, la caparra ti viene rimborsata per intero, senza che tu debba richiederlo.",
        ],
      },
      {
        n: "12",
        title: "Reclami e risoluzione delle controversie",
        paras: [
          `Per qualsiasi reclamo scrivi a ${v.email}: ti risponderemo il prima possibile.`,
          "Se il reclamo non si risolve, puoi rivolgerti anche a un organismo di risoluzione alternativa delle controversie dei consumatori (ADR, art. 141 e seguenti del Codice del Consumo); il Ristorante valuterà caso per caso se aderire.",
        ],
      },
      {
        n: "13",
        title: "Legge applicabile e foro",
        paras: ["Il contratto è regolato dalla legge italiana. Per le controversie è competente il giudice del luogo di residenza o domicilio del consumatore (art. 66-bis del Codice del Consumo). Restano salvi i diritti riconosciuti al consumatore dalla legge."],
      },
      { n: "14", title: "Lingua", paras: ["Le condizioni sono disponibili in italiano e in inglese; in caso di differenze prevale il testo italiano."] },
      {
        n: "15",
        title: "Come si conclude la prenotazione online e dove resta",
        paras: [
          "Scegli le persone, la serata e l'orario, inserisci i tuoi dati e vedi il riepilogo con il prezzo del menù e la caparra. Fino a quando non premi il pulsante di pagamento puoi tornare indietro e correggere ogni dato; il pagamento avviene poi sulla pagina di Stripe.",
          "Il contratto è conservato dal Ristorante: puoi consultarlo in ogni momento nella pagina della tua prenotazione, insieme alle condizioni accettate, e lo ricevi via email con il testo completo di queste condizioni.",
        ],
      },
    ],
  };
}

/** The whole text as one string: what the acceptance log hashes, so the exact words accepted can be proven. */
export const termsPlainText = (t: BookingTerms) =>
  [`${t.title}`, `v${t.version} · ${t.since}`, ...t.sections.map((s) => `${s.n}. ${s.title}\n${s.paras.join("\n")}`)].join("\n\n");

/** The two mandatory boxes of the booking (the second one: specific approval, artt. 1341–1342 c.c.). */
export const CONSENT_TEXT = {
  it: {
    terms: "Ho letto e accetto le Condizioni di prenotazione con caparra, incluse le regole su disdetta, mancata presentazione e annullamento o spostamento della serata.",
    specific:
      "Approvo specificamente, ai sensi degli artt. 1341 e 1342 c.c., i punti 6 (disdetta e trattenuta della caparra), 7 (mancata presentazione), 8 (persone in meno), 10 (esclusione del recesso) e 11 (annullamento o spostamento della serata, scelta tra nuova data e rimborso, conseguenze della mancata scelta) delle Condizioni.",
    withdrawal: "Il diritto di recesso non si applica (art. 59, lett. n, Codice del Consumo): valgono le regole di disdetta indicate.",
    link: "Leggi le condizioni",
  },
  en: {
    terms: "I have read and accept the Booking terms with deposit, including the rules on cancellation, no-show and cancellation or rescheduling of the evening.",
    specific:
      "I specifically approve, under articles 1341 and 1342 of the Italian Civil Code, sections 6 (cancellation and retention of the deposit), 7 (no-show), 8 (fewer guests), 10 (no right of withdrawal) and 11 (cancellation or rescheduling of the evening, choice between new date and refund, consequences of not choosing) of the Terms.",
    withdrawal: "The right of withdrawal does not apply (art. 59(n), Italian Consumer Code): the cancellation rules above apply.",
    link: "Read the terms",
  },
} as const;
