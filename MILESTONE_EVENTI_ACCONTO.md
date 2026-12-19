# Milestone: eventi multipli con menu a prezzo fisso e acconto

Stato:
- **Fasi 1 e 2 sviluppate il 13/12/2026**: eventi multipli, vetrina, prenotazione per evento, flag "Solo menu evento".
- **Fasi 3, 4 e 5 sviluppate il 19/12/2026**: caparra confirmatoria con Stripe Checkout, disdetta con rimborso o trattenuta, Gestione.
- **Collaudo in locale**: database JSON e Stripe sandbox vera, con browser automatico a 375 px. Sono passate 31 verifiche su 31, ripetute dopo la revisione di sicurezza:
  - pagamento con carta di test e ritorno al sito;
  - webhook con firma valida, ripetuta e manomessa;
  - rimborso entro il termine e trattenuta oltre;
  - pagamento abbandonato e ripreso, posti tenuti durante il pagamento;
  - annullamento dallo staff con trattenuta;
  - annullamento della serata con rimborso di tutte le caparre;
  - evento senza caparra invariato;
  - limite di 4 pagamenti aperti per indirizzo.
- **Restano da fare**:
  - eseguire la migrazione `2026-12-19_caparra-eventi.sql` su Supabase e riprovare lì;
  - creare il webhook nella Dashboard Stripe;
  - approvare i testi;
  - modello WhatsApp con la caparra;
  - passaggio all'account live;
  - i punti aperti delle Fasi 1–2 e la modifica delle persone online (Fase 4, vedi sotto).

**Decisione presa**: il versamento si chiama **caparra confirmatoria** (art. 1385 c.c.). Il cliente lo vuole spiegato in italiano e in inglese: è detratto dal conto al ristorante, viene rimborsato se si disdice entro il giorno fissato per l'evento e resta al ristorante dopo.

## Obiettivo

Il locale può avere **più eventi insieme** (es. Menu di Natale e Menu di Capodanno). Ogni evento ha la sua data, il suo prezzo, i suoi posti e **il suo servizio: solo pranzo, solo cena o entrambi**. Chi entra nel sito vede subito gli eventi attivi e può prenotare quello che vuole, arrivando direttamente alla data giusta.

Per gli eventi con menu a prezzo fisso (es. 50 € a persona) il cliente può versare un acconto (default 30% del totale) che blocca il posto. Se disdice entro il termine l'acconto viene rimborsato, dopo viene trattenuto. Chi prenota un tavolo normale nella data di un evento viene invitato a prenotare il menu.

Esempio: 2 persone × 50 € = 100 € → acconto 30 €.

**Per prenotare un menu evento l'acconto è obbligatorio**, anche per una sola persona. La prenotazione è **confermata al 100% solo a pagamento riuscito**: senza pagamento il posto non è prenotato.

L'acconto **non è un costo in più**: viene **detratto dal conto finale**, a fine pasto. Esempio: 2 × 50 € = 100 €, acconto 30 € online, 70 € da pagare in sala. Questo va scritto in modo chiaro e visibile prima del pagamento (vedi "Chiarezza in prenotazione").

Conseguenza: un evento con prenotazione online può essere pubblicato come prenotabile solo se Stripe è configurato. Senza Stripe la pagina evento resta informativa, con "per prenotare chiama il locale", dove il numero è quello del ristorante dalle impostazioni, non quello del cliente (vedi decisione 13).

## Modello: più eventi

- `settings.event` diventa `settings.events: EventSettings[]`. Il vecchio `event` viene letto come primo elemento della lista, quindi nessuna migrazione del database (le impostazioni stanno in un `jsonb`).
- Più eventi possono essere attivi insieme, anche con date sovrapposte.
- Ogni evento ha **due finestre distinte**:
  - **pubblicazione** (`from`/`to`): i giorni in cui l'evento si vede sul sito;
  - **serate dell'evento**: le date in cui si svolge davvero (una o più). Es. Capodanno: visibile dal 1° dicembre, serata il 31.
- **Servizio dell'evento**, impostato dal locale per ogni evento: `pranzo`, `cena` o `entrambi`.
  - Con `entrambi` il locale può avere orari, prezzo e posti diversi tra pranzo e cena (es. brunch di Natale a pranzo, cenone la sera).
  - Il servizio viene riconosciuto con la stessa regola già usata dal sito (`serviceLabel`: pranzo prima delle 17:00, cena dopo).
  - Il wizard mostra solo i servizi dell'evento scelto.
  - Un evento non può essere impostato su un servizio in cui il locale è chiuso quel giorno: il form avvisa.
- **Flag "Solo menu evento"** (per evento, spento di default): vale per le serate e per il servizio dell'evento. Un evento solo cena con il flag acceso blocca le prenotazioni normali a cena di quelle date, ma il pranzo resta prenotabile. Va anche nel database della disponibilità, non solo nell'interfaccia, così non si aggira con un link diretto.
- Un evento archiviato dopo la fine resta in Gestione e si può **duplicare** per l'anno dopo.

## Decisioni

| # | Decisione | Proposta |
|---|---|---|
| 1 | Metodo di pagamento | **Stripe Checkout** con carta, **Apple Pay** e **Google Pay**. Apple Pay e Google Pay non sono fornitori a parte: sono portafogli che passano da Stripe, quindi basta Stripe. Satispay: da verificare se disponibile con Stripe in Italia, non lo contiamo |
| 2 | Percentuale acconto | 30% del totale (persone × prezzo), arrotondato ai centesimi, impostabile per evento. Vale per qualsiasi numero di persone, da 1 in su |
| 3 | Termine di rimborso | 48–72 ore prima dell'evento, impostabile per evento |
| 4 | Dopo il termine | Acconto trattenuto, scritto chiaro prima del pagamento |
| 5 | Posti limitati | Sì: massimo coperti per evento (e per servizio se è su pranzo e cena), chiusura automatica |
| 6 | Evento annullato dal locale | Rimborso totale con bottone in Gestione |
| 7 | Pagamento non completato | La prenotazione **non è confermata**. Posto tenuto 15–30 minuti durante il pagamento, poi si libera. Nessuna conferma WhatsApp/email finché non risulta pagato |
| 8 | No-show | Acconto trattenuto, nessun rimborso. Se si presenta con meno persone vale la decisione 14 |
| 9 | Commissioni Stripe (~1,5% + 0,25 €) | Da decidere: assorbite o sul prezzo |
| 10 | Tavolo normale nelle sere evento | **Flag per evento "Solo menu evento"** (vedi sezione dedicata). Spento: solo avviso e invito. Acceso: nessuna prenotazione normale in quei giorni e servizi |
| 11 | Servizio dell'evento | Scelto dal locale per ogni evento: pranzo, cena o entrambi. Il tavolo normale nell'altro servizio resta prenotabile |
| 13 | Stripe non ancora configurato | L'evento è visibile ma non prenotabile online: "per prenotare chiama il locale" con il telefono. Alternativa da valutare con il cliente: prenotazione senza pagamento come richiesta da confermare |
| 14 | Modifica del numero di persone | **Più persone**: si paga il 30% anche sulle persone in più (es. +2 × 50 € → +30 €), con un secondo pagamento, solo se c'è posto. **Meno persone**: **nessun rimborso**, l'acconto già pagato viene detratto dal conto finale in sala (es. prenotati 2, pagati 30 €, viene 1 persona: menu 50 € − 30 € = 20 € da pagare). Se l'acconto supera il conto (es. 3 persone prenotate, ne viene 1: acconto 45 €, menu 50 €) si paga la differenza; se resta credito non c'è resto in contanti, regola da approvare |
| 15 | Verifica del numero di telefono | **Per gli eventi non c'è verifica del numero**: chi prenota se ne assume il rischio. Se sbaglia il numero e non si presenta, perde l'acconto. Per ridurre gli errori: numero mostrato bene in riepilogo, **email obbligatoria** (Stripe vi manda la ricevuta), e la conferma WhatsApp parte dopo il pagamento. La frase va nelle condizioni (**da approvare**) |
| 16 | Natura fiscale del versamento | **Proposta da far confermare al commercialista: caparra confirmatoria** (art. 1385 c.c.), non "acconto". Nei testi del sito e di Stripe si usa sempre la stessa parola. Il contratto dice che la caparra conferma il tavolo, viene imputata al conto finale se il cliente si presenta ed è trattenuta se non si presenta. All'incasso: ricevuta non fiscale (la ricevuta Stripe o un documento del sito); a fine serata: un solo scontrino sul totale. Se invece il commercialista ritiene che sia un acconto, serve certificarlo al momento dell'incasso (art. 6 c. 4 DPR 633/72) e il modello a scontrino unico non regge |
| 12 | Più eventi nella stessa serata | Ammessi se hanno servizi diversi; avviso in Gestione se due eventi si sovrappongono sullo stesso servizio |

## Giorni "solo menu evento"

Con il flag acceso, in quei giorni **non si accettano prenotazioni normali** nel servizio dell'evento: si può prenotare solo il menu.

**Nel calendario del wizard**
- Il giorno ha un segno diverso dai giorni normali: bordo e puntino dorati, l'etichetta "Evento" e il nome breve ("Capodanno"). Non si affida solo al colore, per l'accessibilità.
- Al tocco del giorno, il pannello sotto il calendario cambia con una breve animazione: appare una scheda dell'evento (locandina piccola, nome, prezzo, servizio) con il messaggio "Per questa sera è disponibile solo il Menu Capodanno".
- Due pulsanti: **"Vedi evento del giorno"** (apre la pagina o la scheda dell'evento) e **"Prenota il menu"** (prosegue nel wizard come prenotazione evento, con data e servizio già fissati).
- La scelta dell'orario e del tavolo normale per quel servizio non compare. Se il giorno ha anche l'altro servizio libero (es. pranzo), resta prenotabile con una nota chiara.
- Se due eventi solo-menu cadono lo stesso giorno in servizi diversi, la scheda li mostra entrambi.

**Altrove**
- Pagina `/prenota` aperta senza evento: le date solo-menu sono segnate con lo stesso stile.
- Link diretto a una data solo-menu: stesso messaggio, mai un errore generico.
- Eventuali richieste "al personale" (gruppi grandi) in quelle date: stessa regola, o rimandate al telefono. **Da decidere con il cliente.**
- WhatsApp e email di conferma: nessun cambiamento, perché sono sempre prenotazioni evento.
- Controllo lato server: una prenotazione normale in un servizio solo-menu viene rifiutata con il messaggio che porta all'evento.

## Testo della caparra (bozza, da approvare)

Non è un parere legale: va fatta rivedere dal commercialista o da un avvocato prima di pubblicarla. Il testo deve essere visibile nel riepilogo, accettato con casella obbligatoria **prima del pagamento**, e il sito conserva data e ora dell'accettazione.

> **Caparra confirmatoria.** Per confermare il tavolo si versa una caparra confirmatoria (art. 1385 c.c.) pari al 30% del menù (es. 30 € per 2 persone da 50 €). Se ti presenti, la caparra viene imputata al conto finale e pagherai solo la differenza. Se non ti presenti, o disdici oltre [termine], la caparra viene trattenuta dal ristorante. Se vieni in meno persone, non c'è rimborso: l'importo versato viene detratto dal conto. Se vieni in più, si versa la caparra anche per le persone aggiunte.

**Punto aperto**: l'art. 1385 c.c. prevede che, se è il locale a non rispettare l'impegno (es. annulla la serata), debba restituire il **doppio** della caparra. Va deciso con il commercialista o l'avvocato come scrivere questo caso (annullamento per forza maggiore, rimborso integrale, ecc.) e inserirlo nelle condizioni. La decisione 6 (rimborso totale se annulla il locale) è il minimo.

Nei testi del sito, di Stripe e dei messaggi si usa sempre la parola "caparra", mai "acconto" o "anticipo".

## Chiarezza in prenotazione

Il cliente deve capire cosa paga prima di pagare. Nel wizard evento, nel riepilogo:
- **Menu**: 50 € a persona × 2 = 100 €
- **Acconto da pagare ora (30%)**: 30 €
- **Da pagare in sala**: 70 €
- Frasi evidenti, non in piccolo, da approvare: "Se non ti presenti l'acconto non viene restituito"; "Se vieni in meno persone non c'è rimborso: l'acconto viene detratto dal conto"; "Controlla il numero di telefono: non viene verificato".
- Frase evidente, non in piccolo: "L'acconto non è un costo in più: sarà detratto dal conto finale dopo la cena."
- Regola di disdetta con data e ora precise ("Rimborso fino a [data e ora]; dopo questo termine l'acconto non viene restituito"), calcolate dal termine dell'evento.
- **Casella obbligatoria** per accettare le condizioni, con link al testo completo. Il pulsante finale dice "Paga l'acconto di 30 € e conferma", non solo "Avanti".
- La stessa sintesi sta anche sulla pagina `/eventi/<slug>` e nel messaggio di conferma (WhatsApp ed email), con l'importo pagato e quello da saldare in sala.
- Tutti i testi delle condizioni sono **da approvare** dal cliente, non inventati. Nota per il commercialista: come anticipo detratto dal conto, la registrazione fiscale va chiarita (vedi lista cliente).

## Come lo vede il cliente

- **Home d'impatto**: se c'è almeno un evento attivo, in alto un blocco a tutta larghezza con locandina, nome, data, servizio ("Cena") e conto alla rovescia, con "Scopri il menu" e "Prenota il tuo posto". Con più eventi diventa un carosello a schede.
- **Popup d'ingresso**: l'evento con la data più vicina, una volta per visita.
- **Barra in alto**: ruota tra gli eventi attivi (l'annuncio generale resta prioritario).
- **Badge "Posti limitati / ultimi N posti"** solo quando il massimo di coperti è impostato e il dato è vero.
- **Pagina `/eventi/<slug>`**: locandina, menu scritto IT/EN, prezzo, servizio, regole, posti rimasti, pulsante "Prenota" sempre visibile su cellulare.
- **Prenotazione diretta**: il pulsante porta a `/prenota?evento=<slug>`. Il wizard parte già con evento, data e servizio scelti: chiede solo persone e dati. Se l'evento ha più serate, si sceglie tra quelle.
- **Tavolo normale in una data con evento**: invito a prenotare il menu.
- **Calendario del wizard**: etichetta "Evento" sul giorno.

## Da fare fuori dal codice (cliente)

- [ ] Per ogni evento: date, servizio (pranzo/cena/entrambi), prezzo, posti massimi, testo del menu, allergeni (**da approvare**, nulla inventato)
- [ ] Account Stripe con dati attività (P.IVA, IBAN, documento)
- [ ] Attivare Apple Pay e Google Pay nelle impostazioni Stripe
- [ ] Chiavi API Stripe (poi variabili d'ambiente su Vercel e `.env.example`)
- [ ] Testi delle condizioni (caparra, trattenuta, termine di disdetta, annullamento da parte del locale): **da approvare**, non inventati; partire dalla bozza "Testo della caparra"
- [ ] Commercialista, **modello preferito dal locale**: un solo scontrino a fine serata sul totale, con l'acconto online indicato come già pagato. Da chiedere: (1) se è ammesso chiamando l'acconto **"caparra confirmatoria"** (art. 1385 c.c.) invece di "acconto", perché la caparra non è corrispettivo finché non viene imputata al conto; (2) come registrare gli incassi Stripe e l'accredito sul conto prima dello scontrino; (3) come registrare l'acconto trattenuto se il cliente non si presenta (nessuno scontrino, perché non c'è servizio). Stripe manda una ricevuta, ma **non è un documento fiscale**. Il nome ("acconto" o "caparra") va deciso prima di scrivere i testi del sito
- [ ] Privacy policy e condizioni di vendita aggiornate
- [ ] Nuovi messaggi WhatsApp approvati da Meta (aggiungerli a `MESSAGGI_META.md`)

## Fasi di sviluppo

### Fase 1: eventi multipli in Gestione (senza pagamenti)
- [x] `types.ts`: `events: EventSettings[]`; per ogni evento id, slug, titolo, dettagli, locandina, finestra di pubblicazione, **serate**, **servizio (pranzo / cena / entrambi)**, prezzo a persona, % acconto, termine rimborso, posti massimi (per servizio), menu IT/EN, popup, barra
- [x] Lettura retrocompatibile del vecchio `event`
- [x] Catena dati: `types.ts` → `schemas.ts` → `seed.ts` → form admin
- [x] Gestione → Eventi: elenco con stato (in corso, programmato, concluso, spento), Nuovo, Duplica, Riordina, anteprima su cellulare
- [x] Avvisi di coerenza nel form: servizio con locale chiuso, due eventi sullo stesso servizio e giorno
- [ ] Flag "Solo menu evento" nel form, con anteprima del calendario (su cellulare)

### Fase 2: vetrina e prenotazione per evento
- [x] Hero e carosello nella home, popup e barra sul più vicino
- [x] Pagina `/eventi/<slug>` (menu, prezzo, servizio, regole, posti rimasti)
- [x] `/prenota?evento=<slug>`: wizard con evento, data e servizio già scelti; prenotazione collegata a `event_id`
- [x] Controllo capienza per evento e servizio
- [x] Avviso nel wizard normale quando la data coincide con un evento
- [x] Etichetta "Evento" sul giorno nel calendario
- [ ] Riga sull'evento nel WhatsApp del tavolo normale
- [x] Flag "Solo menu evento": calendario con segno e animazione, scheda del giorno con "Vedi evento del giorno" e "Prenota il menu", orari normali nascosti
- [x] Rifiuto lato server delle prenotazioni normali nei servizi solo-menu (anche nelle funzioni SQL di disponibilità in `supabase/schema.sql`)

### Fase 3: pagamento con Stripe (modalità test)
- [x] `Booking`: collegamento all'evento, totale, acconto, stato pagamento, id pagamento (`schema.sql` + migrazione)
- [x] Stati pagamento: `in attesa → pagato → rimborsato / trattenuto` (più `scaduto` per chi non paga); stato prenotazione `awaiting_payment`
- [x] Storico del pagamento: colonna `payment` (jsonb) sulla prenotazione, con importi, termine, accettazione delle condizioni, sessione e pagamento Stripe. Scelta al posto di una tabella a parte: un pagamento per prenotazione, lo storico completo resta nella Dashboard Stripe
- [x] Wizard con riepilogo acconto e checkbox condizioni obbligatoria
- [x] Redirect a Stripe Checkout (carta, Apple Pay, Google Pay) e pagina di ritorno
- [x] Webhook Stripe (fonte di verità): pagamento riuscito, sessione scaduta, rimborso; idempotente
- [x] Controllo capienza al momento del pagamento, non solo all'apertura della pagina
- [x] Nessuna verifica WhatsApp del numero per le prenotazioni evento; email obbligatoria; riepilogo con numero ben visibile
- [x] Prenotazione evento confermata solo a pagamento riuscito (webhook, o la pagina del cliente che chiede a Stripe); fino ad allora "in attesa di pagamento", posti tenuti 30 minuti (35 nel database, per un webhook in ritardo)
- [x] Riepilogo con menu, acconto, saldo in sala e frase "detratto dal conto finale"
- [x] Evento non prenotabile online se Stripe non è configurato (pagina informativa con telefono)

### Fase 4: disdetta e rimborso
- [x] Pagina privata `/prenotazione/<token>`: acconto, scadenza rimborso, bottone disdici
- [x] Rimborso automatico entro il termine, trattenuta oltre
- [ ] Aumento persone con pagamento del 30% sulla differenza (controllo capienza); riduzione **senza rimborso**: il credito si detrae dal conto in sala. **Non fatto**: per ora le modifiche di una prenotazione evento passano dal telefono (come previsto nei Rischi)
- [x] Rimborso manuale e annullamento evento in Gestione
- [~] In Gestione, per ogni prenotazione evento: acconto pagato e **saldo da incassare** (fatto, sulle persone prenotate); **manca** il campo "persone presenti" da compilare in sala. Saldo da incassare calcolato (presenti × prezzo − acconto, minimo 0). A fine serata il locale batte **un solo scontrino sul totale** e indica quanto è già stato pagato online

### Fase 5: Gestione e notifiche
- [x] Elenco prenotazioni per evento con colonna pagamento
- [x] Totale incassato e coperti per evento e per servizio
- [~] WhatsApp ed email: la conferma e l'annullamento partono con i modelli attuali, Stripe manda la ricevuta via email; **manca** un modello WhatsApp con caparra e saldo (da approvare da Meta) e il promemoria

### Fase 6: collaudo
- [x] Prova end-to-end con carte di test Stripe (in locale, 31 verifiche). Wallet (Apple/Google Pay) da provare su un telefono vero
- [ ] Prova con due eventi attivi insieme e con evento solo pranzo / solo cena / entrambi
- [x] Verifica su cellulare (375 px, schermate del collaudo); da ripetere a 320 px su un telefono vero
- [ ] Passaggio in produzione
- [x] Aggiornare README, design system, `.env.example`, sezione Vercel, grafo

## Prenotazioni già presenti nelle date dell'evento

Le prenotazioni normali già esistenti nelle date di un evento **non vengono toccate**: restano valide e le gestisce il locale a mano. Gestione mostra l'elenco delle prenotazioni che cadono in un servizio solo-menu (o in un evento) per poterle gestire. Nessun messaggio automatico, nessuna cancellazione e nessun rimborso parte da solo.

## Rischi

- Rimborsi: accredito deciso dalla banca (5–10 giorni).
- Doppie prenotazioni: capienza da verificare al pagamento, per evento e servizio.
- Modifiche dopo il pagamento (persone, data): all'inizio non online, il cliente chiama il locale.
- Flag solo-menu: se si accende dopo che esistono già prenotazioni normali in quei giorni, quelle restano valide; Gestione mostra l'elenco per poterle gestire a mano.
- Eventi sovrapposti sullo stesso servizio: il form avvisa, ma la scelta resta del locale.
- Apple Pay richiede un dominio verificato: con Stripe Checkout ospitato è gestito da Stripe, ma va provato in test.
