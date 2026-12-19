/**
 * The WhatsApp messages sent to guests, as Meta templates ("utility", the birthday wishes "marketing").
 *
 * One source for everything: the script that submits them to Meta
 * (scripts/whatsapp.ts), the automatic sending through YCloud and the
 * hand-sent fallback text all read these definitions, so they can never differ.
 *
 * Texts written by us: TO BE APPROVED by the restaurant (README, "Da completare").
 * Changing a text after Meta approved it means a new template name (bump the _bi_v1 suffix).
 *
 * No runtime imports: Node runs this file directly from the scripts.
 */
import type { WhatsappKind } from "../types";

export const WA_LANGUAGE = "it";
export const WA_FOOTER = "Prometeo Fine Dining · Matera";

export type TemplateDef = {
  kind: WhatsappKind | "birthday";
  /** Meta category: "utility" for the booking messages, "marketing" for the birthday offer (default utility) */
  category?: "UTILITY" | "MARKETING";
  /** Meta template name: lowercase letters, digits, underscores */
  name: string;
  /** body with positional variables {{1}}, {{2}}… (never at the start or end) */
  body: string;
  /** one sample value per variable, required by Meta's review */
  example: string[];
  /** URL button: `path` is appended to the site URL; with `withCode` the short code of the guest's link follows it (/p/K7M2QX9T) */
  button: { text: string; path: string; withCode: boolean };
};

// The booking messages are formal ("Lei"): the Italian text first, two blank lines, then the English
// one, with no "/" between the languages. Each language has its own variables (name, day, time,
// guests, and the address in the confirmation): Italian {{1}}…, English after them.
const paragraphs = (...p: string[]) => p.join("\n\n");
// Meta refuses more than two new lines in a row: a line holding a non-breaking space keeps the gap
const bilingual = (it: string, en: string) => `${it}\n\n \n\n${en}`;
const IT_SAMPLE = ["Mario Rossi", "Sabato 18 ottobre", "21:00", "4"];
const EN_SAMPLE = ["Mario Rossi", "Saturday 18 October", "21:00", "4"];

export const TEMPLATES: Record<WhatsappKind, TemplateDef> = {
  requested: {
    kind: "requested",
    name: "prenotazione_ricevuta_bi_v2",
    body: bilingual(
      paragraphs(
        "Gentile {{1}},",
        "abbiamo ricevuto la Sua richiesta di prenotazione.",
        "Data: {{2}}\nOra: {{3}}\nPersone: {{4}}",
        "La prenotazione non è ancora confermata: stiamo verificando la disponibilità e Le risponderemo al più presto qui su WhatsApp.",
      ),
      paragraphs(
        "Dear {{5}},",
        "We have received your booking request.",
        "Date: {{6}}\nTime: {{7}}\nGuests: {{8}}",
        "Your booking is not confirmed yet: we are checking availability and will reply to you here on WhatsApp shortly.",
      ),
    ),
    example: [...IT_SAMPLE, ...EN_SAMPLE],
    button: { text: "Gestisci · Manage", path: "/p/", withCode: true },
  },
  confirmed: {
    kind: "confirmed",
    name: "prenotazione_confermata_bi_v2",
    body: bilingual(
      paragraphs(
        "Gentile {{1}},",
        "la Sua prenotazione è confermata.",
        "Data: {{2}}\nOra: {{3}}\nPersone: {{4}}\nIndirizzo: {{5}}",
        "La aspettiamo. Se desidera modificare o annullare la prenotazione, utilizzi il pulsante qui sotto.",
      ),
      paragraphs(
        "Dear {{6}},",
        "Your booking is confirmed.",
        "Date: {{7}}\nTime: {{8}}\nGuests: {{9}}\nAddress: {{10}}",
        "We look forward to welcoming you. If you wish to change or cancel your booking, please use the button below.",
      ),
    ),
    example: [...IT_SAMPLE, "Via Michele Torraca 10, Matera", ...EN_SAMPLE, "Via Michele Torraca 10, Matera"],
    button: { text: "Gestisci · Manage", path: "/p/", withCode: true },
  },
  declined: {
    kind: "declined",
    name: "prenotazione_non_accettata_bi_v2",
    body: bilingual(
      paragraphs(
        "Gentile {{1}},",
        "purtroppo non possiamo accettare la Sua richiesta di prenotazione.",
        "Ci scusiamo per l'inconveniente. Se lo desidera, può scegliere un altro giorno o un altro orario dal nostro sito.",
      ),
      paragraphs(
        "Dear {{2}},",
        "Unfortunately we are unable to accept your booking request.",
        "We apologise for the inconvenience. If you wish, you can choose another day or time on our website.",
      ),
    ),
    // no details and no reason: only the guest's name, once per language
    example: [IT_SAMPLE[0], EN_SAMPLE[0]],
    button: { text: "Prenota · Book", path: "/prenota", withCode: false },
  },
  cancelled: {
    kind: "cancelled",
    name: "prenotazione_annullata_bi_v2",
    body: bilingual(
      paragraphs(
        "Gentile {{1}},",
        "Le confermiamo che la Sua prenotazione è stata annullata.",
        "Data: {{2}}\nOra: {{3}}\nPersone: {{4}}",
        "Se ha bisogno di aiuto o desidera spostarla a un'altra data, risponda a questo messaggio o ci chiami. Sarà un piacere accoglierLa presto.",
      ),
      paragraphs(
        "Dear {{5}},",
        "We confirm that your booking has been cancelled.",
        "Date: {{6}}\nTime: {{7}}\nGuests: {{8}}",
        "If you need help or would like to move it to another date, simply reply to this message or give us a call. We hope to welcome you soon.",
      ),
    ),
    example: [...IT_SAMPLE, ...EN_SAMPLE],
    button: { text: "Prenota · Book", path: "/prenota", withCode: false },
  },

  // ---- events with a caparra (MESSAGGI_META.md, "Eventi con caparra") ----

  // instead of "confirmed" when the caparra is paid: event, caparra, refund deadline
  eventConfirmed: {
    kind: "eventConfirmed",
    name: "evento_confermato_bi_v1",
    body: bilingual(
      paragraphs(
        "Gentile {{1}},",
        "la Sua prenotazione per {{2}} è confermata.",
        "Data: {{3}}\nOra: {{4}}\nPersone: {{5}}\nCaparra versata: {{6}}\nIndirizzo: {{7}}",
        "La caparra non è un costo in più: viene detratta dal conto a fine pasto. Può disdire con il rimborso della caparra fino alle 23:59 di {{8}}; dopo, la caparra resta al ristorante. Per gestire la prenotazione utilizzi il pulsante qui sotto.",
      ),
      paragraphs(
        "Dear {{9}},",
        "Your booking for {{10}} is confirmed.",
        "Date: {{11}}\nTime: {{12}}\nGuests: {{13}}\nDeposit paid: {{14}}\nAddress: {{15}}",
        "The deposit is not an extra charge: it is deducted from your bill at the end of the meal. You can cancel with a refund of the deposit until 11:59 pm on {{16}}; after that, the deposit is kept by the restaurant. To manage your booking, please use the button below.",
      ),
    ),
    example: [
      "Mario Rossi", "Cenone di San Silvestro", "Giovedì 31 dicembre", "20:30", "2", "30 €", "Via Michele Torraca 10, Matera", "martedì 29 dicembre",
      "Mario Rossi", "Cenone di San Silvestro", "Thursday 31 December", "20:30", "2", "€30", "Via Michele Torraca 10, Matera", "Tuesday 29 December",
    ],
    button: { text: "Gestisci · Manage", path: "/p/", withCode: true },
  },
  // the restaurant moved the evening: new date, reason, choose on the page (new date or refund)
  eventMoved: {
    kind: "eventMoved",
    // {{7}}/{{16}}: "il rimborso della caparra di 30 €" or, without a caparra, "l'annullamento della prenotazione";
    // {{9}}/{{18}}: what happens without a choice, as set in Gestione (stays, or refunded)
    name: "evento_spostato_bi_v2",
    body: bilingual(
      paragraphs(
        "Gentile {{1}},",
        "la serata {{2}} del {{3}} è stata spostata a {{4}} alle ore {{5}}.\nMotivo: {{6}}",
        "Con il pulsante qui sotto può scegliere se mantenere la prenotazione per la nuova data oppure ottenere {{7}}. Può scegliere fino a {{8}}; se non sceglie, {{9}}. Ci scusiamo per il disagio.",
      ),
      paragraphs(
        "Dear {{10}},",
        "The {{11}} evening on {{12}} has been moved to {{13}} at {{14}}.\nReason: {{15}}",
        "Using the button below you can choose to keep your booking for the new date or get {{16}}. You can choose until {{17}}; if you do not choose, {{18}}. We apologise for the inconvenience.",
      ),
    ),
    example: [
      "Mario Rossi", "Cenone di San Silvestro", "giovedì 31 dicembre", "venerdì 1 gennaio", "20:30", "un guasto all'impianto elettrico", "il rimborso della caparra di 30 €", "martedì 30 dicembre alle 20:30", "la prenotazione resta valida per la nuova data",
      "Mario Rossi", "Cenone di San Silvestro", "Thursday 31 December", "Friday 1 January", "20:30", "a fault in the electrical system", "a refund of your €30 deposit", "Tuesday 30 December at 20:30", "your booking remains valid for the new date",
    ],
    button: { text: "Scegli · Choose", path: "/p/", withCode: true },
  },
  // the restaurant cancelled the evening: reason, the caparra is refunded on its own
  eventCancelled: {
    kind: "eventCancelled",
    // {{5}}/{{10}}: the refund of the caparra, or (an event without a caparra) that the booking is cancelled
    name: "evento_annullato_bi_v2",
    body: bilingual(
      paragraphs(
        "Gentile {{1}},",
        "purtroppo la serata {{2}} del {{3}} è stata annullata.\nMotivo: {{4}}",
        "{{5}} Ci scusiamo per il disagio e speriamo di accoglierLa presto.",
      ),
      paragraphs(
        "Dear {{6}},",
        "Unfortunately the {{7}} evening on {{8}} has been cancelled.\nReason: {{9}}",
        "{{10}} We apologise for the inconvenience and hope to welcome you soon.",
      ),
    ),
    example: [
      "Mario Rossi", "Cenone di San Silvestro", "giovedì 31 dicembre", "un guasto all'impianto elettrico", "La caparra di 30 € Le viene rimborsata per intero sulla carta usata per pagare, senza che debba fare nulla: l'accredito richiede di solito 5–10 giorni lavorativi.",
      "Mario Rossi", "Cenone di San Silvestro", "Thursday 31 December", "a fault in the electrical system", "Your €30 deposit is being refunded in full to the card you paid with, with nothing for you to do: it usually takes 5–10 business days.",
    ],
    button: { text: "Dettagli · Details", path: "/p/", withCode: true },
  },
};

/**
 * Birthday wishes with an offer: a "marketing" template, sent only to guests who
 * ticked the birthday box. The terms are all written in the message, so the guest knows
 * them before booking (Codice del Consumo): {{2}} the offer written in Gestione →
 * Promozioni (IT / EN); {{3}} / {{5}} the days it is valid for, in Italian and English
 * (birthday.ts offerValidity), fixed when the link is created; {{4}} the restaurant's
 * phone (Locale e orari). One booking only, subject to availability and the staff's
 * confirmation, an ID with the date of birth, not combinable, no cash.
 * The button is the guest's own birthday link, /auguri/<code>.
 * The STOP line is required by Meta for marketing and handled by the webhook.
 * v1 and v2 were withdrawn while Meta was reviewing them: their names can't be used again.
 */
export const BIRTHDAY_TEMPLATE: TemplateDef = {
  kind: "birthday",
  category: "MARKETING",
  name: "auguri_compleanno_bi_v3",
  body: paragraphs(
    "Gentile / Dear {{1}},",
    "tanti auguri di buon compleanno da tutti noi di Prometeo!\nHappy birthday from all of us at Prometeo!",
    "Per festeggiare Le riserviamo / Our gift for you: {{2}}",
    "Offerta personale, valida per una sola prenotazione {{3}}, con il pulsante qui sotto o al numero {{4}}, salvo disponibilità e nostra conferma. Il festeggiato mostra al ristorante un documento d'identità con la data di nascita. Non cumulabile con altre promozioni né convertibile in denaro.",
    "Personal offer, valid for one booking {{5}}, via the button below or by phone, subject to availability and our confirmation. ID with date of birth required. Not combinable with other offers or exchangeable for cash.",
    "Per non ricevere più questi messaggi risponda STOP.\nReply STOP to unsubscribe.",
  ),
  example: ["Mario Rossi", "un calice di benvenuto / a welcome glass of wine", "dal 31 ottobre al 4 novembre", "+39 391 352 9286", "from 31 October to 4 November"],
  button: { text: "Prenota / Book", path: "/auguri/", withCode: true },
};

/** Every template to submit to Meta (scripts/whatsapp.ts). */
export const ALL_TEMPLATES: TemplateDef[] = [...Object.values(TEMPLATES), BIRTHDAY_TEMPLATE];

/** Meta rejects parameters with new lines, tabs or more than 4 spaces in a row. */
export const cleanParam = (s: string) => s.replace(/[\r\n\t]+/g, " ").replace(/ {2,}/g, " ").trim().slice(0, 300);

const fill = (text: string, values: string[]) => text.replace(/\{\{(\d+)\}\}/g, (_, n) => values[Number(n) - 1] ?? "");

/** Meta refuses a message whose body, once filled, is longer than this. */
export const BODY_MAX = 1024;
/** The body as Meta receives it, to check it against BODY_MAX before sending. */
export const filledBody = (def: TemplateDef, values: string[]) => fill(def.body, values.map(cleanParam));
const trimSlash = (url: string) => url.replace(/\/+$/, "");

/** Where the button leads. `link`: the guest's own page, used by the buttons `withCode`. */
export const buttonUrl = (def: TemplateDef, siteUrl: string, link?: string) =>
  def.button.withCode && link ? link : `${trimSlash(siteUrl)}${def.button.path}`;

/**
 * The message as the guest reads it when the staff sends it by hand: a typed
 * message has no button, so the link is written out and called a link.
 */
export function renderMessage(def: TemplateDef, values: string[], siteUrl: string, link?: string) {
  const body = fill(def.body, values.map(cleanParam)).replace("il pulsante qui sotto", "il link qui sotto").replace("the button below", "the link below");
  return `${body}\n\n${def.button.text}: ${buttonUrl(def, siteUrl, link)}`;
}

/** `components` for YCloud's send API; `code`: the short code of the guest's link. */
export function sendComponents(def: TemplateDef, values: string[], code?: string) {
  const components: Record<string, unknown>[] = [{ type: "body", parameters: values.map((v) => ({ type: "text", text: cleanParam(v) })) }];
  if (def.button.withCode) components.push({ type: "button", sub_type: "url", index: 0, parameters: [{ type: "text", text: code ?? "" }] });
  return components;
}

/** Body of YCloud's "create template" API (POST /v2/whatsapp/templates). */
export function createRequest(def: TemplateDef, siteUrl: string, wabaId: string) {
  const base = trimSlash(siteUrl);
  return {
    wabaId,
    name: def.name,
    language: WA_LANGUAGE,
    category: def.category ?? "UTILITY",
    components: [
      { type: "BODY", text: def.body, example: { body_text: [def.example] } },
      { type: "FOOTER", text: WA_FOOTER },
      {
        type: "BUTTONS",
        buttons: [
          def.button.withCode
            ? { type: "URL", text: def.button.text, url: `${base}${def.button.path}{{1}}`, example: [`${base}${def.button.path}K7M2QX9T`] }
            : { type: "URL", text: def.button.text, url: `${base}${def.button.path}` },
        ],
      },
    ],
  };
}
