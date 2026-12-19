# Messaggi WhatsApp da far approvare a Meta

Bozza **da approvare col cliente** prima dell'invio. Ogni messaggio è **in italiano e in inglese nello stesso messaggio** e dà del **Lei** al cliente.
I testi veri sono in `src/lib/whatsapp/templates.ts`: questo file li riporta per leggerli comodamente.
Le parti tra doppie graffe `{{1}}`, `{{2}}`… sono i dati che cambiano a ogni prenotazione.
Una volta approvato, un testo non si può più modificare: se serve cambiarlo si crea un modello nuovo (nome con la versione successiva).

## Che cosa finisce al posto delle variabili

Nei messaggi delle prenotazioni ogni lingua ha le sue variabili: prima quelle della parte italiana, poi quelle della parte inglese.

| Variabile | Cosa contiene | Esempio |
|---|---|---|
| nome | nome e cognome come li ha scritti il cliente (una volta per lingua) | Mario Rossi |
| giorno (it / en) | il giorno, in italiano nella parte italiana e in inglese in quella inglese | Sabato 18 ottobre · Saturday 18 October |
| ora | orario | 21:00 |
| persone | numero di persone, solo la cifra | 4 |
| indirizzo | solo nella conferma | Via Michele Torraca 10, Matera |

Tra la parte italiana e quella inglese ci sono **due righe vuote**, senza barre o altri separatori (Meta non accetta più di due “a capo” di fila, quindi il vuoto è fatto con una riga che contiene uno spazio invisibile). Il messaggio di rifiuto usa solo il nome.
Il link non sta nel testo: è il **pulsante** sotto il messaggio. Quando lo staff invia il messaggio a mano, il pulsante diventa un link scritto in fondo (“usi il link qui sotto” / “please use the link below”).

---

## 1. Richiesta ricevuta
Nome modello: `prenotazione_ricevuta_bi_v2` · Categoria: Utility · Lingua: Italiano

```
Gentile {{1}},

abbiamo ricevuto la Sua richiesta di prenotazione.

Data: {{2}}
Ora: {{3}}
Persone: {{4}}

La prenotazione non è ancora confermata: stiamo verificando la disponibilità e Le risponderemo al più presto qui su WhatsApp.


Dear {{5}},

We have received your booking request.

Date: {{6}}
Time: {{7}}
Guests: {{8}}

Your booking is not confirmed yet: we are checking availability and will reply to you here on WhatsApp shortly.
```

Piè di pagina: `Prometeo Fine Dining · Matera`
Pulsante (link): `Gestisci · Manage` → `https://DOMINIO/p/{{1}}` (codice d'esempio per Meta: `K7M2QX9T`)

---

## 2. Prenotazione confermata
Nome modello: `prenotazione_confermata_bi_v2` · Categoria: Utility · Lingua: Italiano

```
Gentile {{1}},

la Sua prenotazione è confermata.

Data: {{2}}
Ora: {{3}}
Persone: {{4}}
Indirizzo: {{5}}

La aspettiamo. Se desidera modificare o annullare la prenotazione, utilizzi il pulsante qui sotto.


Dear {{6}},

Your booking is confirmed.

Date: {{7}}
Time: {{8}}
Guests: {{9}}
Address: {{10}}

We look forward to welcoming you. If you wish to change or cancel your booking, please use the button below.
```

Piè di pagina: `Prometeo Fine Dining · Matera`
Pulsante (link): `Gestisci · Manage` → `https://DOMINIO/p/{{1}}`

---

## 3. Richiesta non accettata
Nome modello: `prenotazione_non_accettata_bi_v2` · Categoria: Utility · Lingua: Italiano

Nessun dettaglio e **nessun motivo**: c'è solo il nome del cliente, una volta per lingua.

```
Gentile {{1}},

purtroppo non possiamo accettare la Sua richiesta di prenotazione.

Ci scusiamo per l'inconveniente. Se lo desidera, può scegliere un altro giorno o un altro orario dal nostro sito.


Dear {{2}},

Unfortunately we are unable to accept your booking request.

We apologise for the inconvenience. If you wish, you can choose another day or time on our website.
```

Piè di pagina: `Prometeo Fine Dining · Matera`
Pulsante (link): `Prenota · Book` → `https://DOMINIO/prenota` (link fisso)

In Gestione, *Rifiuta* fa scegliere tra **Messaggio standard** (questo, parte da solo) e **Scrivo io il messaggio** (testo libero che inizia con “Gentile Mario Rossi,” e parte solo a mano).

---

## 4. Prenotazione annullata
Nome modello: `prenotazione_annullata_bi_v2` · Categoria: Utility · Lingua: Italiano

```
Gentile {{1}},

Le confermiamo che la Sua prenotazione è stata annullata.

Data: {{2}}
Ora: {{3}}
Persone: {{4}}

Se ha bisogno di aiuto o desidera spostarla a un'altra data, risponda a questo messaggio o ci chiami. Sarà un piacere accoglierLa presto.


Dear {{5}},

We confirm that your booking has been cancelled.

Date: {{6}}
Time: {{7}}
Guests: {{8}}

If you need help or would like to move it to another date, simply reply to this message or give us a call. We hope to welcome you soon.
```

Piè di pagina: `Prometeo Fine Dining · Matera`
Pulsante (link): `Prenota · Book` → `https://DOMINIO/prenota` (link fisso)

---

## 5. Auguri di compleanno
Nome modello: `auguri_compleanno_bi_v3` · Categoria: **Marketing** · Lingua: Italiano
(`_v1` e `_v2` sono stati ritirati mentre Meta li esaminava: quei nomi non si possono più usare. Il `_v3` scrive nel messaggio tutte le condizioni dell'offerta, giorni compresi.)

Parte solo ai clienti che nel modulo di prenotazione hanno indicato giorno e mese del compleanno **e** spuntato il consenso apposito.

| Variabile | Cosa contiene | Esempio |
|---|---|---|
| `{{1}}` | nome del cliente (solo il nome se quello completo non ci sta) | Mario Rossi |
| `{{2}}` | l'offerta scritta in *Gestione → Promozioni*, italiano / inglese (max 60 caratteri ciascuna) | un calice di benvenuto / a welcome glass of wine |
| `{{3}}` | i giorni validi, in italiano | per il giorno del Suo compleanno, mercoledì 28 ottobre · dal 27 al 30 ottobre · per domenica 1° novembre o martedì 3 novembre · dal 31 ottobre al 4 novembre (nei giorni di apertura) |
| `{{4}}` | telefono principale di *Locale e orari* | +39 391 352 9286 |
| `{{5}}` | i giorni validi, in inglese | on your birthday, Wednesday 28 October · from 27 to 30 October · … |

```
Gentile / Dear {{1}},

tanti auguri di buon compleanno da tutti noi di Prometeo!
Happy birthday from all of us at Prometeo!

Per festeggiare Le riserviamo / Our gift for you: {{2}}

Offerta personale, valida per una sola prenotazione {{3}}, con il pulsante qui sotto o al numero {{4}}, salvo disponibilità e nostra conferma. Il festeggiato mostra al ristorante un documento d'identità con la data di nascita. Non cumulabile con altre promozioni né convertibile in denaro.

Personal offer, valid for one booking {{5}}, via the button below or by phone, subject to availability and our confirmation. ID with date of birth required. Not combinable with other offers or exchangeable for cash.

Per non ricevere più questi messaggi risponda STOP.
Reply STOP to unsubscribe.
```

Piè di pagina: `Prometeo Fine Dining · Matera`
Pulsante (link): `Prenota / Book` → `https://DOMINIO/auguri/{{1}}` — il **link personale** del cliente (codice d'esempio per Meta: `K7M2QX9T`)

Esempio per Meta: Mario Rossi · un calice di benvenuto / a welcome glass of wine · dal 31 ottobre al 4 novembre · +39 391 352 9286 · from 31 October to 4 November

**Perché le condizioni sono tutte nel messaggio** (Codice del Consumo, artt. 20–23: le condizioni di un'offerta vanno date chiare *prima* che il cliente scelga): chi lo riceve sa subito per quali giorni vale, che vale una volta, che la prenotazione va confermata da noi, che serve un documento e che non si somma ad altre promozioni né si cambia in denaro. Le stesse condizioni sono scritte sulla pagina del link prima di prenotare.

**Le condizioni promesse non cambiano.** Offerta e giorni si fissano quando parte il messaggio e restano quelli per quel cliente (sono salvati sul suo link). Se in Gestione si cambia offerta o giorni, vale solo per gli auguri successivi. Se nel frattempo si aggiunge una chiusura straordinaria in uno dei giorni promessi, quel giorno sparisce dal link: conviene avvisare il cliente e proporgli un altro giorno.

**Il link personale** (`/auguri/K7M2QX9T`): si crea con gli auguri; apre la prenotazione con i soli giorni promessi, nome e numero già compilati, l'offerta di compleanno al posto delle promozioni. Le persone si scelgono come sempre, ma è sempre una richiesta che lo staff conferma in Gestione (anche per 1 persona); se il compleanno è un giorno di chiusura la pagina lo spiega. In Gestione la prenotazione compare solo quando il cliente la invia, con l'etichetta “Compleanno”. Si usa una volta; se il cliente annulla o la richiesta viene rifiutata, torna valido fino all'ultimo giorno. Per le telefonate lo staff trova offerta e giorni validi in *Clienti → Compleanni in arrivo*.

Meta chiede per il marketing un modo per smettere di riceverli: la riga STOP. Chi risponde STOP viene tolto in automatico (webhook).

---

## Eventi con caparra (bozze, da approvare e poi inviare a Meta)

Tre modelli nuovi per le prenotazioni degli eventi con caparra, oltre ai cinque sopra. **Da approvare col cliente e con l'avvocato** insieme alle condizioni (`MILESTONE_CAPARRA_CONDIZIONI.md`).

Quando parte ciascun messaggio:

| Momento | Messaggio |
|---|---|
| Il pagamento della caparra va a buon fine | **6. Prenotazione evento confermata**, al posto della conferma normale (n. 2) |
| Il ristorante sposta la serata (forza maggiore o scelta propria: stesso testo) | **7. Serata spostata** |
| Il ristorante annulla la serata senza nuova data | **8. Serata annullata** (il rimborso parte da solo) |
| Lo staff annulla **una sola** prenotazione evento (es. il cliente ha chiamato) | n. 4 *Prenotazione annullata*, come oggi |
| **Il cliente annulla da solo dalla sua pagina** | **nessun messaggio WhatsApp**: l'esito (caparra rimborsata o trattenuta) è scritto sulla pagina della prenotazione e lo staff riceve la notifica in Gestione |

Variabili in più rispetto ai messaggi normali:

| Variabile | Cosa contiene | Esempio |
|---|---|---|
| evento | titolo dell'evento (una volta per lingua) | Cenone di San Silvestro |
| caparra | importo pagato | 30 € · €30 |
| termine (it / en) | ultimo giorno per disdire con rimborso | lunedì 29 dicembre · Monday 29 December |
| nuova data / ora | dopo lo spostamento | giovedì 31 dicembre · 20:30 |
| motivo | il testo scritto dallo staff quando sposta o annulla (max 100 caratteri, uguale nelle due lingue se non c'è la traduzione) | un guasto all'impianto elettrico |
| scadenza (it / en) | fino a quando il cliente può scegliere (48 ore prima della nuova serata) | martedì 29 dicembre alle 20:30 |

### 6. Prenotazione evento confermata
Nome modello: `evento_confermato_bi_v1` · Categoria: Utility · Lingua: Italiano

```
Gentile {{1}},

la Sua prenotazione per {{2}} è confermata.

Data: {{3}}
Ora: {{4}}
Persone: {{5}}
Caparra versata: {{6}}
Indirizzo: {{7}}

La caparra non è un costo in più: viene detratta dal conto a fine pasto. Può disdire con il rimborso della caparra fino alle 23:59 di {{8}}; dopo, la caparra resta al ristorante. Per gestire la prenotazione utilizzi il pulsante qui sotto.


Dear {{9}},

Your booking for {{10}} is confirmed.

Date: {{11}}
Time: {{12}}
Guests: {{13}}
Deposit paid: {{14}}
Address: {{15}}

The deposit is not an extra charge: it is deducted from your bill at the end of the meal. You can cancel with a refund of the deposit until 11:59 pm on {{16}}; after that, the deposit is kept by the restaurant. To manage your booking, please use the button below.
```

Piè di pagina: `Prometeo Fine Dining · Matera`
Pulsante (link): `Gestisci · Manage` → `https://DOMINIO/p/{{1}}` (codice d'esempio per Meta: `K7M2QX9T`)

Esempio per Meta: Mario Rossi · Cenone di San Silvestro · Giovedì 31 dicembre · 20:30 · 2 · 30 € · Via Michele Torraca 10, Matera · martedì 29 dicembre · (parte inglese con gli stessi dati)

---

### 7. Serata spostata
Nome modello: `evento_spostato_bi_v2` · Categoria: Utility · Lingua: Italiano

`{{7}}` / `{{16}}`: *il rimborso della caparra di 30 €* (senza caparra: *l'annullamento della prenotazione*).
`{{9}}` / `{{18}}`: cosa succede senza scelta, come impostato in Gestione: *la prenotazione resta valida per la nuova data*, oppure *la caparra Le viene rimborsata per intero e la prenotazione è annullata*.

```
Gentile {{1}},

la serata {{2}} del {{3}} è stata spostata a {{4}} alle ore {{5}}.
Motivo: {{6}}

Con il pulsante qui sotto può scegliere se mantenere la prenotazione per la nuova data oppure ottenere {{7}}. Può scegliere fino a {{8}}; se non sceglie, {{9}}. Ci scusiamo per il disagio.


Dear {{10}},

The {{11}} evening on {{12}} has been moved to {{13}} at {{14}}.
Reason: {{15}}

Using the button below you can choose to keep your booking for the new date or get {{16}}. You can choose until {{17}}; if you do not choose, {{18}}. We apologise for the inconvenience.
```

Piè di pagina: `Prometeo Fine Dining · Matera`
Pulsante (link): `Scegli · Choose` → `https://DOMINIO/p/{{1}}`

---

### 8. Serata annullata
Nome modello: `evento_annullato_bi_v2` · Categoria: Utility · Lingua: Italiano

`{{5}}` / `{{10}}`: *La caparra di 30 € Le viene rimborsata per intero sulla carta usata per pagare, senza che debba fare nulla: l'accredito richiede di solito 5–10 giorni lavorativi.* (senza caparra: *La Sua prenotazione è annullata.*)

```
Gentile {{1}},

purtroppo la serata {{2}} del {{3}} è stata annullata.
Motivo: {{4}}

{{5}} Ci scusiamo per il disagio e speriamo di accoglierLa presto.


Dear {{6}},

Unfortunately the {{7}} evening on {{8}} has been cancelled.
Reason: {{9}}

{{10}} We apologise for the inconvenience and hope to welcome you soon.
```

Piè di pagina: `Prometeo Fine Dining · Matera`
Pulsante (link): `Dettagli · Details` → `https://DOMINIO/p/{{1}}`

**Note per l'approvazione.** Sono messaggi di servizio sul contratto (categoria *Utility*), non promozionali: niente inviti a prenotare altro. Il motivo è scritto dallo staff: va tenuto breve e fattuale, perché un testo che sembra pubblicità farebbe ricategorizzare il modello come *Marketing*. Finché Meta non li approva, lo staff invia gli stessi testi a mano dalla pagina *Partecipanti* dell'evento (testo pronto con “Invia su WhatsApp”).

---

## Come farli convalidare

1. ~~Collega il numero in YCloud~~ — fatto: +39 333 744 7469 (Prometeo Fine Dining) risulta collegato.
2. **Fai approvare i testi al cliente**: leggete insieme questo file e correggete quello che non va (le correzioni vanno poi riportate in `src/lib/whatsapp/templates.ts`).
3. **Aggiungi il metodo di pagamento su Meta** (Business Manager → Pagamenti WhatsApp): senza, i messaggi automatici non partono.
4. **Decidi il dominio definitivo** e mettilo in `NEXT_PUBLIC_SITE_URL` in `.env.local` e su Vercel. Il link del pulsante resta fissato da Meta e non si cambia più.
5. ~~Inviali a Meta~~ — fatto: i 4 modelli delle prenotazioni `_bi_v1` e gli auguri `_v3` (26/10/2026) sono stati inviati; i `_bi_v2` con l'italiano sopra e l'inglese sotto vanno inviati con `npm run whatsapp -- templates`; webhook con le risposte STOP attivo. Controlla con `npm run whatsapp -- check`.
6. **Aspetta l'approvazione**: di solito entro 24 ore. Controlla con `npm run whatsapp -- check`.
7. **Se Meta ne boccia uno**: in YCloud → Templates leggi il motivo, correggi il testo e rinvia con un nome nuovo (versione successiva). Le cause più comuni sono un testo che sembra promozionale, una variabile attaccata all'inizio o alla fine, o un link che non porta al sito.
8. **Prova**: `npm run whatsapp -- test +39…` manda un messaggio vero, a pagamento.
