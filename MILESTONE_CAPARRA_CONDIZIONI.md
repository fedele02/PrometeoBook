# Milestone: caparra, condizioni legali e spostamento delle serate

Seguito di `MILESTONE_EVENTI_ACCONTO.md`.

**Stato al 19/12/2026 (sera).**
- **Fasi A, B e C sviluppate** sul branch `test`.
- Collaudo sul database di test (Supabase vero, Stripe sandbox, browser automatico a 375 px): **46 verifiche su 46**.
  - Pagamento, rimborso e trattenuta.
  - Pagamento abbandonato e limiti.
  - Gestione.
  - Pagine delle condizioni e registro delle accettazioni (versione, hash SHA-256, IP).
  - Serata spostata con scelta del cliente: rimborso, nuova data accettata, nessuna risposta.
  - Serata annullata.
  - Registro non cancellabile.
- **Restano**:
  - approvazione dei testi (avvocato, commercialista);
  - ragione sociale e REA;
  - invio email attivo (Resend);
  - modelli WhatsApp approvati da Meta;
  - Fase D.

All'inizio mancavano:
- i **documenti legali**;
- lo **spostamento/annullamento delle serate con la scelta del cliente**;
- la **conferma del numero** prima del pagamento;
- alcune rifiniture.

Questo documento raccoglie le decisioni, tutte le casistiche, le fasi di sviluppo e **i testi da far approvare a un avvocato** prima della pubblicazione.

> **I testi sono una bozza scritta da noi sulla base della normativa italiana, non un parere legale.** Vanno letti e approvati da un avvocato, e la parte fiscale dal commercialista, prima di andare sul sito vero. Sul sito sono segnati **da approvare**.

## Decisioni prese (19/12/2026)

| # | Tema | Decisione |
|---|---|---|
| D1 | Email per i reclami e per la richiesta del doppio | `prometeofinedining@gmail.com` |
| D2 | Il cliente non risponde alla proposta di nuova data | **Resta sulla nuova data**. Se poi non si presenta, la caparra resta al ristorante. Va scritto nelle condizioni (vedi nota legale N1) |
| D3 | Il diritto al doppio della caparra | Scritto **solo nelle condizioni accettate alla prenotazione**. Al momento della scelta (nuova data / rimborso) **nessun richiamo** al doppio |
| D4 | Verifica del numero su WhatsApp | **Nessuna verifica**. Prima del pagamento un **popup** chiede "Il tuo numero è corretto?" con **Sì** e **Modifica** |
| D5 | Commissioni Stripe | **A carico del ristorante**: il cliente paga solo la caparra |
| D6 | Lingua del testo sotto il pulsante di Stripe | **La lingua del cliente**, una sola |
| D7 | Nome del versamento | **Caparra confirmatoria** (art. 1385 c.c.), da confermare col commercialista |
| D8 | Annullamento o spostamento da parte del ristorante | Lo staff indica il motivo: **forza maggiore** (cause non imputabili) oppure **scelta del ristorante**. Il cliente sceglie **nuova data** o **rimborso integrale** |

## Note legali da sottoporre all'avvocato

**N1 · Nuova data se il cliente non risponde (D2).** Il Codice del Consumo presume vessatoria la clausola che permette al professionista di **modificare da solo le caratteristiche del servizio senza un giustificato motivo indicato nel contratto** (art. 33, c. 2, lett. m, D.Lgs. 206/2005). La data della serata è una caratteristica del servizio. Per ridurre il rischio, le condizioni:
1. indicano i motivi che giustificano lo spostamento (forza maggiore, elenco al punto 11);
2. fissano limiti (nuova data entro 30 giorni dall'originale, stesso servizio);
3. lasciano al cliente il diritto di rifiutare e avere il rimborso integrale fino a 48 ore prima della nuova serata;
4. fanno accettare la clausola in modo specifico alla prenotazione (seconda casella, artt. 1341–1342 c.c.).

**Rischio residuo:** basso per la forza maggiore. **Più alto quando lo spostamento è una scelta del ristorante**: lì manca un "giustificato motivo". Se un cliente contestasse, la clausola potrebbe essere dichiarata nulla e la caparra trattenuta per un no-show sulla nuova data andrebbe restituita. **Proposta tecnica:** il comportamento in caso di mancata risposta si imposta in Gestione separatamente per i due motivi. Di default vale D2 per entrambi; l'avvocato può decidere di applicarlo solo alla forza maggiore.

**N11 · Valore probatorio dei clic.** Le accettazioni con un clic, registrate nel registro non modificabile (Fase A) e affiancate dai dati di Stripe, sono documenti informatici che il giudice valuta liberamente (art. 20 CAD). Fanno prova se non disconosciute (art. 2712 c.c.). Per la **specifica approvazione** degli artt. 1341–1342 c.c. parte della giurisprudenza richiede la firma elettronica e non ritiene sufficiente la casella spuntata: la seconda casella resta prova della conoscenza delle clausole, non una garanzia assoluta della loro validità.

**N2 · Doppio della caparra solo nelle condizioni (D3).** La rinuncia al doppio è valida se il cliente sa di averlo. Lo sa perché le condizioni accettate alla prenotazione lo dicono, e le richiama in modo specifico (seconda casella). Al momento della scelta il testo dei pulsanti dice che la scelta "chiude la questione" e rimanda alle condizioni già accettate, senza ripetere il doppio. **Rischio residuo:** un cliente potrebbe sostenere di non ricordare la clausola. Lo riduce il link "Condizioni che hai accettato il [data]" nella stessa schermata della scelta.

**N3 · Recesso.** Per i contratti a distanza il recesso di 14 giorni **non si applica** ai servizi di ristorazione con data specifica (art. 59, c. 1, lett. n, Cod. Consumo). **Va però detto prima della conclusione del contratto** (art. 49, c. 1, lett. m).

**N4 · Trattenuta e clausola penale.** Il 30% del menù non è "manifestamente eccessivo" (art. 33, c. 2, lett. f). La trattenuta è giustificata dal posto riservato e non utilizzabile da altri. Se il ristorante decide di alzare la percentuale, oltre il 50% andrebbe rivalutato.

**N5 · Persone in meno.** La parte di caparra corrispondente ai posti prenotati e non usati viene trattenuta come una mancata presentazione parziale. Esempio: 10 persone prenotate, 2 presenti, caparra 150 € e conto 100 € → 50 € trattenuti. Da confermare.

**N6 · Termini di decadenza.** Nessuna clausola fa perdere al cliente un diritto se non lo "reclama" entro un termine (art. 2965 c.c.; art. 33, c. 2, lett. t, Cod. Consumo). Quando il cliente sceglie il rimborso, il rimborso parte da solo.

**N7 · Fisco.** La ricevuta di Stripe non è un documento fiscale. Scontrino unico a fine pasto, caparra imputata al conto e caparra trattenuta per no-show: modello da confermare col commercialista (vedi `MILESTONE_EVENTI_ACCONTO.md`, decisione 16). Le condizioni restano neutre: "il documento fiscale è emesso secondo la normativa vigente".

**N8 · Dati del venditore.** Ragione sociale, sede, P.IVA, REA ed email sono obbligatori nel commercio elettronico (art. 7 D.Lgs. 70/2003; art. 49 Cod. Consumo). **Manca la ragione sociale.**

**N9 · Prezzi.** Al consumatore vanno indicati IVA inclusa: "50 € a persona, IVA inclusa".

**N10 · Supporto durevole.** Dopo la conclusione del contratto il cliente deve ricevere la conferma e le condizioni su un supporto durevole (art. 51, c. 7, Cod. Consumo). La soluzione prevista:
- la pagina della prenotazione mostra le condizioni accettate, nella versione esatta, con data e ora, e le rende scaricabili o stampabili;
- un'email di conferma con il link, se si attiva Resend.

## Tutte le casistiche

| # | Situazione | Cosa succede | Stato |
|---|---|---|---|
| C1 | Cliente disdice **entro** il termine | Rimborso integrale automatico su Stripe | ✅ |
| C2 | Cliente disdice **dopo** il termine | Caparra trattenuta | ✅ |
| C3 | Cliente **non si presenta** | Caparra trattenuta: lo staff annulla con "trattieni" | ✅ |
| C4 | Vengono **in meno** | Nessun rimborso. La caparra si scala dal conto e l'eventuale eccedenza è trattenuta (N5) | ✅ caparra scalata · ⏳ testo eccedenza |
| C5 | Vengono **in più** | Si regola in sala al prezzo del menù, se c'è posto. Nessuna caparra in più | ✅ (aggiunta online: facoltativa, non prevista) |
| C6 | Pagamento **non completato** | Dopo 30 minuti i posti si liberano, nessun addebito, nessun messaggio | ✅ |
| C7 | Cliente **chiama** per disdire | Lo staff annulla: rimborso entro il termine, trattenuta dopo | ✅ |
| C8 | Pagamento arrivato **dopo la scadenza** | Prenotazione confermata e avviso allo staff per controllare i posti | ✅ |
| C9 | Pagamento **non corrispondente** o senza prenotazione | Rimborso automatico | ✅ |
| C10 | **Rimborso non riuscito** su Stripe | La prenotazione resta com'era e compare un messaggio d'errore | ✅ |
| C11 | Stripe **non configurato** | Evento prenotabile solo per telefono | ✅ |
| C12 | Ristorante **sposta** la serata per **forza maggiore** | Proposta al cliente: **nuova data** o **rimborso integrale**. Senza risposta resta sulla nuova data (D2). Assente la nuova sera → trattenuta | ⏳ Fase B |
| C13 | Ristorante **annulla** la serata per **forza maggiore** senza nuova data | Rimborso integrale automatico a tutti | ✅ (oggi "Annulla la serata") · ⏳ motivo da registrare |
| C14 | Ristorante **sposta** la serata per **sua scelta** | Come C12. Il diritto al doppio è solo nelle condizioni (D3); la scelta del cliente chiude la questione (N2). Senza risposta resta sulla nuova data (N1: rischio più alto) | ⏳ Fase B |
| C15 | Ristorante **annulla** per **sua scelta** senza nuova data | Rimborso integrale automatico. Il cliente può chiedere il doppio via email (condizioni, punto 11.3) e lo staff paga la differenza dalla Dashboard Stripe | ⏳ Fase B (registrazione del motivo) |
| C16 | Cliente sceglie **rimborso** dopo una proposta | Rimborso integrale automatico e prenotazione annullata | ⏳ Fase B |
| C17 | Cliente sceglie la **nuova data** | Prenotazione spostata, caparra e condizioni invariate, nuovo termine di rimborso calcolato sulla nuova data | ⏳ Fase B |
| C18 | Nuova data **piena** per il servizio | Lo spostamento in Gestione avvisa dei coperti. Lo staff può spostare comunque: decide il ristorante | ⏳ Fase B |
| C19 | Cliente vuole **cambiare data** di sua iniziativa | Non online: chiama il ristorante (condizioni, punto 10) | ✅ |
| C20 | Numero di telefono **sbagliato** | Popup di conferma prima del pagamento (D4). Il rischio resta del cliente (condizioni, punto 4) | ⏳ Fase C |

## Fasi di sviluppo (sul branch `test`)

### Fase A · Documenti legali
- [x] Pagina `/condizioni-prenotazione` (e `/en/booking-terms`) con il testo qui sotto. Versionata: la versione accettata viene salvata sulla prenotazione (`payment.terms_version`).
- [x] Wizard: **due caselle obbligatorie**.
  - Accettazione delle condizioni, con il link.
  - Approvazione specifica delle clausole 6, 8, 9 e 11 (artt. 1341–1342 c.c.).
- [x] **Registro delle accettazioni** (tabella `booking_consents`, solo inserimenti: un trigger nel database rifiuta modifica e cancellazione). Una riga per ogni azione del cliente:
  - accettazione delle condizioni;
  - approvazione specifica (artt. 1341–1342);
  - conferma del numero;
  - "accetto la nuova data" / "preferisco il rimborso" (Fase B).

  Per ogni riga si salvano:
  - prenotazione, tipo e data/ora del server;
  - versione delle condizioni e **hash SHA-256 del testo esatto** mostrato;
  - testo della casella o del pulsante;
  - IP e user agent;
  - importo in gioco.

  Serve come prova in caso di contestazione: documento informatico (art. 20 CAD; art. 2712 c.c.), insieme ai dati indipendenti di Stripe (pagamento, email, rimborsi). Va conservato per il tempo indicato nell'informativa privacy, fino a 10 anni.
- [x] Testi delle condizioni salvati per versione (mai sovrascritti), così ogni prenotazione rimanda al testo che il cliente ha davvero accettato.
- [x] "IVA inclusa" accanto ai prezzi dell'evento (pagina evento, riepilogo).
- [x] Frase sul **recesso non applicabile** nel riepilogo prima del pagamento.
- [x] Pagina della prenotazione: "Condizioni accettate il [data e ora] · versione [x]" con link e stampa (supporto durevole).
- [x] Informativa privacy: sezione "Pagamenti con Stripe" in IT/EN (testo sotto).
- [~] Ragione sociale e REA: campi pronti in Gestione → Locale e orari, compaiono nelle condizioni. **Da inserire i dati veri** (visura camerale); fino ad allora le condizioni mostrano "[da completare]".

### Fase B · Partecipanti dell'evento, sposta o annulla la serata con messaggio ai clienti
- [x] **Pagina "Partecipanti"** per ogni evento: Gestione → Eventi → [evento] → Partecipanti.
  - Divisa per serata e servizio, con prenotazioni, coperti, caparre incassate e posti liberi in cima.
  - Elenco con nome, persone, telefono, email, stato della caparra e, dopo uno spostamento, la risposta del cliente (nuova data accettata / rimborso / in attesa).
  - Azioni sulla singola prenotazione: chiama, WhatsApp, annulla con rimborso o trattenuta.
  - Azioni sulla serata separate in fondo: "Sposta la serata" e "Annulla la serata".
  - Elenco stampabile per la sala.
- [x] **Procedura guidata in tre passaggi**.
  1. Sposta (con la nuova data) o annulla.
  2. Motivo legale (forza maggiore / scelta del ristorante) e **testo per i clienti** con anteprima del messaggio.
  3. Riepilogo e conferma: prenotazioni, coperti e caparre coinvolte.
- [x] **Messaggio ai partecipanti** con il motivo e il pulsante che apre la loro prenotazione. Canali:
  - **email** via Resend (email presente in tutte le prenotazioni con caparra; testo libero; serve `RESEND_API_KEY` e il dominio del ristorante);
  - **WhatsApp** via YCloud con un nuovo modello Meta "serata spostata/annullata", con data e motivo come campi (da aggiungere a `MESSAGGI_META.md` e far approvare);
  - **a mano**: "Invia su WhatsApp" con il testo pronto per chi non è stato raggiunto.

  Stato di ogni invio visibile nella pagina Partecipanti. Ogni messaggio è registrato nel registro delle accettazioni con testo, data e ora. Comunicazione di servizio sul contratto: nessun consenso marketing richiesto.
- [x] Testi del messaggio (da approvare):
  - IT: "Gentile [nome], la serata [titolo] del [data] è stata [spostata al [nuova data] / annullata]: [motivo]. Ci scusiamo per il disagio. Dal pulsante qui sotto puoi scegliere se tenere la prenotazione per la nuova data o avere il rimborso della caparra di [importo]." Se annullata senza nuova data: "La caparra di [importo] ti viene rimborsata per intero, senza che tu debba fare nulla."
  - EN: "Dear [name], the [title] evening on [date] has been [rescheduled to [new date] / cancelled]: [reason]. We apologise for the inconvenience. Using the button below you can choose to keep your booking for the new date or have your [amount] deposit refunded." Cancelled without a new date: "Your [amount] deposit is being refunded in full, with nothing for you to do."

### Fase B (seguito) · Scelta del cliente e regole
- [x] Gestione → Eventi → serata: **"Sposta la serata"** accanto ad "Annulla la serata".
  - Lo staff sceglie il motivo (**forza maggiore** / **scelta del ristorante**) e la nuova data, entro 30 giorni.
  - Gestione avvisa se il servizio della nuova data è pieno.
- [x] "Annulla la serata" chiede anche il motivo e lo registra.
- [x] Ogni prenotazione coinvolta passa in "**Proposta di nuova data**".
  - Il cliente la trova sulla sua pagina con i due pulsanti (testi sotto). È avvisato su WhatsApp con il modello "annullamento/spostamento" da approvare da Meta, o a mano dallo staff.
- [x] Le scelte del cliente:
  - "Accetto la nuova data": la prenotazione si sposta e la caparra resta.
  - "Preferisco il rimborso": rimborso integrale e annullamento.
  - Si salvano scelta, testo mostrato, data e ora.
- [x] Senza risposta fino a 48 ore prima della nuova serata: resta sulla nuova data (D2).
  - Il comportamento è impostabile per motivo (N1).
  - Applicato dal cron giornaliero e dalla pagina del cliente.
- [x] Gestione: elenco delle risposte (accettate / rimborsate / in attesa) per ogni serata spostata.
- [x] Il "doppio" (C15) resta una richiesta via email. Lo staff vede la scelta del cliente e, se dovuto, rimborsa la differenza dalla Dashboard Stripe.

### Fase C · Conferma del numero e rifiniture
- [x] Popup prima del pagamento: "Il tuo numero è corretto?" con il numero grande, **Sì, è corretto** e **Modifica** (D4). Testi sotto.
- [x] **Avviso del termine di rimborso sulla pagina della prenotazione** (solo sul sito, **nessun WhatsApp**). Riquadro in cima, che cambia con la data (fuso di Roma):
  - prima del termine, colore `ok`: "Puoi disdire con il rimborso della caparra fino a [giorno], ore 23:59 (mancano N giorni)." / "You can cancel with a refund of the deposit until [day], 11:59 pm (N days left).";
  - l'ultimo giorno, colore `gold`: "Oggi è l'ultimo giorno per disdire con il rimborso della caparra (fino alle 23:59)." / "Today is the last day to cancel with a refund of the deposit (until 11:59 pm).";
  - dopo il termine, colore `ember`: "Il termine per disdire con il rimborso è scaduto il [giorno]: se disdici o non ti presenti, la caparra resta al ristorante." / "The deadline to cancel with a refund passed on [day]: if you cancel or do not show up, the deposit is kept by the restaurant."

  Già presenti e da mantenere: la riga del riquadro "Caparra confirmatoria" che cambia dopo il termine, l'avviso verde o arancione prima di confermare la disdetta, e in Gestione "rimborsabile fino a… / non più rimborsabile".
- [x] Testo sotto il pulsante di Stripe nella lingua del cliente, presa dalla lingua del browser (D6).
- [x] Nota "commissioni a carico del ristorante" nelle condizioni (D5).
- [~] **Messaggi WhatsApp degli eventi** (nel codice; da approvare col cliente e da inviare a Meta): testi in `MESSAGGI_META.md`, sezione "Eventi con caparra". Si riportano in `src/lib/whatsapp/templates.ts` e si inviano a Meta dopo l'approvazione.
  - **6. Prenotazione evento confermata** (al pagamento riuscito, al posto della conferma normale): evento, caparra versata, termine di rimborso e pulsante "Gestisci".
  - **7. Serata spostata**: motivo, nuova data, scelta tra nuova data e rimborso, pulsante "Scegli".
  - **8. Serata annullata**: motivo, rimborso automatico, pulsante "Dettagli".
  - **Il cliente annulla da solo: nessun WhatsApp.** L'esito è scritto solo sulla pagina della prenotazione e lo staff riceve la notifica in Gestione (è già così). Lo staff che annulla una singola prenotazione usa il messaggio 4 come oggi.
- [ ] Facoltativo: campo "persone presenti" in sala, per calcolare la parte trattenuta (N5).

### Fase D · Pubblicazione (solo dopo l'approvazione)
- [ ] Testi approvati dall'avvocato; modello fiscale confermato dal commercialista.
- [ ] Merge di `test` su `main`.
- [ ] Migrazioni sul database **reale**: `2026-12-19_caparra-eventi.sql`, più quella della Fase B.
- [ ] Account Stripe **live** intestato al ristorante; chiave e webhook live su Vercel **Production**; dominio registrato per Apple Pay.
- [ ] Revoca del token Supabase personale usato per creare il progetto di test.

---

## Testi da approvare

I campi tra parentesi quadre li riempie il sito: [titolo], [data], [importo], [termine]. Quelli in **grassetto maiuscolo** vanno forniti dal ristorante.

### 1. Condizioni di prenotazione con caparra (IT)

> **Condizioni di prenotazione degli eventi con caparra confirmatoria**
> Versione 1 · in vigore dal [data di pubblicazione]
>
> **1. Chi siamo.** Il servizio è fornito da **[RAGIONE SOCIALE]**, con sede in Via Michele Torraca 10, 75100 Matera, P.IVA [P.IVA], **[REA]**, email prometeofinedining@gmail.com, telefono [telefono] (di seguito "il Ristorante").
>
> **2. Oggetto.** Queste condizioni regolano la prenotazione online delle serate a menù a prezzo fisso ("eventi") per cui il Ristorante chiede una caparra. Le prenotazioni dei tavoli normali non prevedono pagamenti online.
>
> **3. Prezzo e caparra.** Il prezzo del menù è indicato a persona, IVA inclusa. Per prenotare si versa una **caparra confirmatoria** ai sensi dell'art. 1385 del Codice civile, pari alla percentuale del prezzo del menù indicata nell'evento, moltiplicata per il numero di persone. Il pagamento avviene con carta, Apple Pay o Google Pay tramite Stripe; il sito del Ristorante non riceve né conserva i dati della carta. Le commissioni del pagamento sono a carico del Ristorante: non paghi nulla in più della caparra.
>
> **4. Conclusione del contratto.** La prenotazione è confermata solo quando il pagamento della caparra va a buon fine. Durante il pagamento i posti restano riservati per 30 minuti: se il pagamento non si completa, la prenotazione decade senza alcun addebito. Il numero di telefono e l'email che indichi servono per la conferma e per le comunicazioni sulla prenotazione: sei responsabile della loro correttezza.
>
> **5. La caparra al ristorante.** La caparra non è un costo aggiuntivo: al momento del pagamento del conto, a fine pasto, viene detratta dall'importo dovuto. Le consumazioni non comprese nel menù (ad esempio bevande extra) si pagano a parte. Il documento fiscale è emesso dal Ristorante secondo la normativa vigente; la ricevuta di Stripe non è un documento fiscale.
>
> **6. Disdetta da parte tua.** Puoi disdire dalla pagina della tua prenotazione o contattando il Ristorante.
> a) Se disdici **entro le 23:59 del giorno indicato nel riepilogo** ([termine]), la caparra ti viene rimborsata per intero, sullo stesso metodo di pagamento. L'accredito dipende dalla tua banca e di solito richiede 5–10 giorni lavorativi.
> b) Se disdici dopo quel termine, la caparra è trattenuta dal Ristorante (art. 1385, comma 2, c.c.).
>
> **7. Mancata presentazione.** Se non ti presenti, la caparra è trattenuta dal Ristorante.
>
> **8. Persone in meno o in più.** Se vieni con meno persone di quelle prenotate, la caparra non viene rimborsata per le persone assenti: l'intero importo versato viene detratto dal conto. Se la caparra supera il conto finale, la parte eccedente è trattenuta, perché corrisponde ai posti riservati e non utilizzati. Se vieni con più persone, i posti aggiuntivi sono soggetti a disponibilità e si pagano al Ristorante al prezzo del menù.
>
> **9. Modifiche.** Data, orario e numero di persone non si modificano online: per qualsiasi modifica contatta il Ristorante, che la accetterà se possibile.
>
> **10. Diritto di recesso.** Trattandosi di un servizio di ristorazione da prestare in una data specifica, **il diritto di recesso previsto per i contratti a distanza non si applica** (art. 59, comma 1, lett. n, del Codice del Consumo). Valgono le regole di disdetta del punto 6.
>
> **11. Annullamento o spostamento della serata da parte del Ristorante.**
> 11.1 *Cause non imputabili al Ristorante.* Se la serata non può svolgersi per cause di forza maggiore o comunque non imputabili al Ristorante (ad esempio provvedimenti delle autorità, eventi atmosferici o calamità, guasti gravi e improvvisi agli impianti, malattia improvvisa o lutto del personale indispensabile), il Ristorante può annullarla oppure proporti una nuova data per lo stesso servizio, entro 30 giorni dalla data originale.
> 11.2 *Scelta del Ristorante.* Se il Ristorante annulla o sposta la serata per una propria scelta, può proporti una nuova data alle stesse condizioni del punto 11.1.
> 11.3 *Le tue possibilità.* In entrambi i casi puoi scegliere, dalla pagina della tua prenotazione, se accettare la nuova data (la caparra resta valida per la nuova serata e si applicano queste condizioni, con il termine di disdetta ricalcolato sulla nuova data) oppure ottenere il rimborso integrale della caparra. Nel solo caso del punto 11.2 hai inoltre diritto, in alternativa, a ottenere il doppio della caparra versata (art. 1385, comma 2, c.c.), richiedendolo a prometeofinedining@gmail.com. Scegliendo la nuova data o il rimborso dalla pagina della prenotazione, accetti quella soluzione come definitiva e non avrai altro da richiedere per l'annullamento o lo spostamento.
> 11.4 *Se non scegli.* Puoi scegliere fino a 48 ore prima dell'inizio della nuova serata. Se non scegli entro quel momento, la prenotazione resta valida per la nuova data e, se non ti presenti, si applica il punto 7.
> 11.5 *Annullamento senza nuova data.* Se il Ristorante annulla senza proporre una nuova data, la caparra ti viene rimborsata per intero, senza che tu debba richiederlo.
>
> **12. Reclami.** Per qualsiasi reclamo scrivi a prometeofinedining@gmail.com: ti risponderemo il prima possibile.
>
> **13. Legge applicabile e foro.** Il contratto è regolato dalla legge italiana. Per le controversie è competente il giudice del luogo di residenza o domicilio del consumatore (art. 66-bis del Codice del Consumo). Restano salvi i diritti riconosciuti al consumatore dalla legge.
>
> **14. Lingua.** Le condizioni sono disponibili in italiano e in inglese; in caso di differenze prevale il testo italiano.

**Casella 1 (obbligatoria):** "Ho letto e accetto le [Condizioni di prenotazione con caparra](link), incluse le regole su disdetta, mancata presentazione e annullamento o spostamento della serata."

**Casella 2 (obbligatoria, approvazione specifica):** "Approvo specificamente, ai sensi degli artt. 1341 e 1342 c.c., i punti 6 (disdetta e trattenuta della caparra), 7 (mancata presentazione), 8 (persone in meno), 10 (esclusione del recesso) e 11 (annullamento o spostamento della serata, scelta tra nuova data e rimborso, conseguenze della mancata scelta)."

**Riepilogo prima del pagamento, aggiunta:** "Il diritto di recesso non si applica (art. 59, lett. n, Codice del Consumo): valgono le regole di disdetta indicate."

### 2. Booking terms with confirmation deposit (EN)

> **Booking terms for events with a confirmation deposit**
> Version 1 · effective from [publication date]
>
> **1. Who we are.** The service is provided by **[COMPANY NAME]**, Via Michele Torraca 10, 75100 Matera, Italy, VAT no. [VAT], **[REA]**, email prometeofinedining@gmail.com, phone [phone] ("the Restaurant").
>
> **2. Scope.** These terms govern online bookings of fixed-price menu evenings ("events") for which the Restaurant asks for a deposit. Regular table bookings involve no online payment.
>
> **3. Price and deposit.** The menu price is per person, VAT included. To book, you pay a **confirmation deposit** (*caparra confirmatoria*, art. 1385 of the Italian Civil Code) equal to the percentage of the menu price shown for the event, multiplied by the number of guests. Payment is made by card, Apple Pay or Google Pay through Stripe; the Restaurant's website never receives or stores your card details. Payment fees are paid by the Restaurant: you pay nothing more than the deposit.
>
> **4. Conclusion of the contract.** Your booking is confirmed only once the deposit payment has gone through. While you pay, the seats are held for 30 minutes: if the payment is not completed, the booking lapses and nothing is charged. You are responsible for the accuracy of the phone number and email you provide, which are used to confirm and manage your booking.
>
> **5. The deposit at the restaurant.** The deposit is not an extra charge: when you pay the bill at the end of your meal, it is deducted from the amount due. Items not included in the menu (for example extra drinks) are paid separately. The tax receipt is issued by the Restaurant in accordance with the law; Stripe's receipt is not a tax document.
>
> **6. Cancellation by you.** You can cancel from your booking page or by contacting the Restaurant.
> a) If you cancel **by 11:59 pm on the day shown in your summary** ([deadline]), the deposit is refunded in full to the same payment method. The time it takes to reach you depends on your bank, usually 5–10 business days.
> b) If you cancel after that deadline, the deposit is kept by the Restaurant (art. 1385(2) of the Italian Civil Code).
>
> **7. No-show.** If you do not show up, the deposit is kept by the Restaurant.
>
> **8. Fewer or more guests.** If fewer guests come than booked, the deposit is not refunded for the missing guests: the whole amount paid is deducted from the bill. If the deposit exceeds the final bill, the excess is kept, as it corresponds to seats held and not used. If more guests come, the extra seats are subject to availability and are paid at the restaurant at the menu price.
>
> **9. Changes.** Date, time and number of guests cannot be changed online: contact the Restaurant, which will accommodate changes where possible.
>
> **10. Right of withdrawal.** As this is a restaurant service to be provided on a specific date, **the right of withdrawal for distance contracts does not apply** (art. 59(1)(n) of the Italian Consumer Code). The cancellation rules in section 6 apply.
>
> **11. Cancellation or rescheduling by the Restaurant.**
> 11.1 *Causes beyond the Restaurant's control.* If the evening cannot take place due to force majeure or other causes not attributable to the Restaurant (for example orders of the authorities, weather events or natural disasters, serious and sudden equipment failures, sudden illness or bereavement of essential staff), the Restaurant may cancel it or offer you a new date for the same service, within 30 days of the original date.
> 11.2 *The Restaurant's choice.* If the Restaurant cancels or reschedules the evening by its own choice, it may offer you a new date on the same terms as in 11.1.
> 11.3 *Your options.* In both cases you can choose, on your booking page, either to accept the new date (the deposit remains valid for the new evening and these terms apply, with the cancellation deadline recalculated on the new date) or to receive a full refund of the deposit. In the case of 11.2 only, you are also entitled, as an alternative, to receive double the deposit paid (art. 1385(2) of the Italian Civil Code) by requesting it at prometeofinedining@gmail.com. By choosing the new date or the refund on your booking page, you accept that solution as final and will have no further claim for the cancellation or rescheduling.
> 11.4 *If you do not choose.* You can choose up to 48 hours before the start of the new evening. If you have not chosen by then, the booking remains valid for the new date and, if you do not show up, section 7 applies.
> 11.5 *Cancellation without a new date.* If the Restaurant cancels without offering a new date, the deposit is refunded in full without you having to ask.
>
> **12. Complaints.** For any complaint write to prometeofinedining@gmail.com: we will reply as soon as possible.
>
> **13. Governing law and jurisdiction.** The contract is governed by Italian law. Disputes fall within the jurisdiction of the court of the consumer's place of residence or domicile (art. 66-bis of the Italian Consumer Code). Your statutory rights as a consumer are not affected.
>
> **14. Language.** These terms are available in Italian and English; in case of differences the Italian text prevails.

**Box 1 (required):** "I have read and accept the [Booking terms with deposit](link), including the rules on cancellation, no-show and cancellation or rescheduling of the evening."

**Box 2 (required, specific approval):** "I specifically approve, under articles 1341 and 1342 of the Italian Civil Code, sections 6 (cancellation and retention of the deposit), 7 (no-show), 8 (fewer guests), 10 (no right of withdrawal) and 11 (cancellation or rescheduling of the evening, choice between new date and refund, consequences of not choosing)."

**Summary before payment, addition:** "The right of withdrawal does not apply (art. 59(n), Italian Consumer Code): the cancellation rules above apply."

### 3. Informativa privacy, nuova sezione (IT / EN)

> **Pagamenti con Stripe (prenotazione degli eventi con caparra).** Per gli eventi con caparra raccogliamo anche la tua email, per la conferma e la ricevuta, e conserviamo l'importo pagato, la data e l'ora in cui hai accettato le condizioni e il riferimento del pagamento. Il pagamento è gestito da Stripe Payments Europe, Ltd. (Irlanda), che tratta i dati della carta come titolare autonomo secondo la propria informativa (stripe.com/it/privacy); il nostro sito non riceve né conserva i dati della carta. Stripe può trasferire dati negli Stati Uniti con le garanzie previste dal GDPR (decisione di adeguatezza EU-US Data Privacy Framework e clausole contrattuali standard). Base giuridica: esecuzione del contratto (art. 6.1.b GDPR) e obblighi di legge, anche fiscali (art. 6.1.c). Conserviamo questi dati per il tempo necessario a gestire la prenotazione e poi per i periodi richiesti dalla normativa fiscale e civilistica (fino a 10 anni, art. 2220 c.c.).

> **Payments with Stripe (event bookings with a deposit).** For events with a deposit we also collect your email, for the confirmation and the receipt, and we keep the amount paid, the date and time you accepted the terms, and the payment reference. Payments are processed by Stripe Payments Europe, Ltd. (Ireland), which handles card data as an independent controller under its own privacy notice (stripe.com/privacy); our website never receives or stores card details. Stripe may transfer data to the United States with the safeguards required by the GDPR (EU-US Data Privacy Framework adequacy decision and standard contractual clauses). Legal basis: performance of the contract (art. 6(1)(b) GDPR) and legal obligations, including tax obligations (art. 6(1)(c)). We keep these data for as long as needed to manage the booking and then for the periods required by tax and civil law (up to 10 years, art. 2220 of the Italian Civil Code).

### 4. Popup di conferma del numero (D4)

| IT | EN |
|---|---|
| **Il tuo numero è corretto?** | **Is your number correct?** |
| [+39 333 123 4567] (grande) | [+39 333 123 4567] (large) |
| Qui riceverai la conferma della prenotazione. Il numero non viene verificato: se è sbagliato non potremo contattarti. | Your booking confirmation will be sent here. The number is not verified: if it is wrong we will not be able to reach you. |
| Pulsante principale: **Sì, è corretto · Vai al pagamento** | Main button: **Yes, it's correct · Go to payment** |
| Pulsante secondario: **Modifica** (torna al campo telefono) | Secondary button: **Edit** (back to the phone field) |

### 5. Proposta di nuova data, pagina del cliente (Fase B)

Stesso testo per i due motivi, come previsto da D3. Il motivo viene comunque registrato in Gestione.

| IT | EN |
|---|---|
| **La serata del [data originale] è stata spostata** | **The evening of [original date] has been rescheduled** |
| Ci scusiamo per il cambiamento. Ti proponiamo la nuova data: **[nuova data], ore [ora]**, alle stesse condizioni. La tua caparra di [importo] resta valida. | We apologise for the change. We are offering you a new date: **[new date] at [time]**, on the same terms. Your [amount] deposit remains valid. |
| Pulsante: **Accetto la nuova data** | Button: **I accept the new date** |
| Pulsante: **Preferisco il rimborso della caparra** | Button: **I'd rather have my deposit refunded** |
| Sotto i pulsanti: "Puoi scegliere fino al [scadenza]. Se non scegli, la prenotazione resta valida per la nuova data. La tua scelta è definitiva, come previsto al punto 11 delle [condizioni che hai accettato il [data]](link)." | Below the buttons: "You can choose until [deadline]. If you do not choose, your booking remains valid for the new date. Your choice is final, as set out in section 11 of the [terms you accepted on [date]](link)." |
| Dopo "Accetto": "Perfetto: ti aspettiamo [nuova data] alle [ora]. Puoi disdire con rimborso fino al [nuovo termine]." | After "Accept": "Great: we look forward to seeing you on [new date] at [time]. You can cancel with a refund until [new deadline]." |
| Dopo "Rimborso": "Prenotazione annullata. La caparra di [importo] ti viene rimborsata sulla carta usata per pagare: l'accredito richiede di solito 5–10 giorni lavorativi." | After "Refund": "Booking cancelled. Your [amount] deposit is being refunded to the card you paid with: it usually takes 5–10 business days." |

**Annullamento senza nuova data** (pagina del cliente): "La serata del [data] è stata annullata dal ristorante. La tua caparra di [importo] ti viene rimborsata per intero sulla carta usata per pagare (5–10 giorni lavorativi). Ci scusiamo per il disagio." / "The evening of [date] has been cancelled by the restaurant. Your [amount] deposit is being refunded in full to the card you paid with (5–10 business days). We apologise for the inconvenience."

### 6. Testo sotto il pulsante di Stripe (D6, una lingua)

- IT: "La caparra non è un costo in più: a fine pasto viene scalata dal conto. Disdetta con rimborso entro [termine], ore 23:59. Condizioni accettate sul sito di Prometeo."
- EN: "The deposit is not an extra charge: it is deducted from your bill at the end of the meal. Cancel with a refund by [deadline], 11:59 pm. Terms accepted on the Prometeo website."


## Verifica legale del 19/12/2026 (ricerca, da confermare con l'avvocato)

Fatta su Normattiva, Brocardi, EUR-Lex e fonti di settore. Le correzioni ai testi sono già nel codice:
- rimando al punto 11.3 sotto i pulsanti della scelta;
- tetto alla trattenuta per le persone in meno;
- art. 1386 c.c. come seconda base della trattenuta;
- punto 12 su reclami e ADR;
- punto 15 sulla conclusione online (D.Lgs. 70/2003 art. 12);
- telefono sempre indicato;
- email di conferma con il **testo completo** delle condizioni (un link non è supporto durevole: CGUE C-49/11);
- privacy: art. 2946 c.c. per il registro, art. 2220 c.c. per i documenti contabili.

### Quando il cliente può ottenere più soldi di quanto prevedono le condizioni

| Caso | Cosa può chiedere | Rischio | Cosa fare |
|---|---|---|---|
| Serata annullata o spostata **per scelta del ristorante** | Il doppio della caparra (art. 1385 c. 2) **oppure**, in alternativa, il **risarcimento integrale del danno provato** (art. 1385 c. 3; Cass. SS.UU. 553/2009), ad es. viaggio e albergo di chi arriva da fuori Matera. Non si può escludere per contratto (art. 36 Cod. Consumo) | Medio-alto sul singolo caso (100–600 €), raro se il ristorante non annulla per comodità | Spostare o annullare per scelta propria il meno possibile e avvisare subito. Facoltativo: nel riepilogo "Se arrivi da fuori, scegli viaggio e alloggio con cancellazione gratuita" (da approvare) |
| Annullamento per **forza maggiore** contestato | Il doppio e i danni, se il giudice ritiene la causa evitabile o imputabile (onere della prova del ristorante, art. 1218) | Medio se si chiama "forza maggiore" ciò che non lo è (es. personale malato sostituibile) | Usare "forza maggiore" solo per cause vere. Annotare motivo e prova (il registro conserva il testo inviato) |
| Spostamento senza risposta, poi assenza (D2) | Restituzione della caparra trattenuta se la clausola 11.4 viene ritenuta vessatoria (art. 33 c. 2 lett. m; artt. 1256 c. 2, 1464 c.c.) | Basso-medio per la forza maggiore, **più alto per la scelta del ristorante** (circa una caparra per caso) | Consigliato: in Gestione impostare "rimborso" se il cliente non risponde a uno spostamento **per scelta del ristorante**. Il testo delle condizioni si adegua da solo |
| Rinuncia al doppio con la scelta (D3) | Il doppio, sostenendo di non aver saputo di rinunciarvi (art. 36 c. 2; art. 1965 c.c.) | Medio solo nel caso 11.2 | Fatto: la nota sotto i pulsanti richiama il punto 11.3 "dove trovi anche i tuoi diritti". Più sicuro ma contro D3: nominare il doppio sul pulsante |
| Disdetta tardiva o no-show | Restituzione se il giudice riqualifica la clausola (caparra penitenziale, art. 1386) o la ritiene eccessiva | Basso (il 30% non è eccessivo) | Fatto: art. 1386 come seconda base. Processo: dopo un no-show, comunicare al cliente "esercitiamo il recesso e tratteniamo la caparra (punto 7)" |
| Rimborso in ritardo | Interessi legali (art. 1224 c.c.), pochi centesimi | Trascurabile | I rimborsi partono subito su Stripe. Su carta Stripe accetta rimborsi entro circa 180 giorni (da verificare): con prenotazioni a 30 giorni non è un problema |
| **Chargeback** (contestazione alla banca) | Lo storno del pagamento più la commissione di contestazione Stripe | Medio come frequenza | Il registro delle accettazioni (testo, hash, IP, ora), l'email con le condizioni e la ricevuta Stripe sono le prove da allegare. Rispondere sempre entro il termine Stripe |
| Pratiche commerciali scorrette, AGCM | Sanzioni amministrative, non soldi al cliente | Molto basso con testi chiari | Condizioni in evidenza prima del pagamento (fatto) |

La piattaforma europea ODR è chiusa dal 20/07/2025 (Reg. UE 2024/3228): **il link non va messo**.

### Ancora da decidere o da fare
- **Email di conferma obbligatoria in produzione** (art. 51 c. 7): attivare Resend (`RESEND_API_KEY`, `BOOKING_FROM_EMAIL` con il dominio del ristorante). Senza, la conferma con le condizioni arriva solo come pagina del sito, che secondo la CGUE non basta.
- **Pulsante di pagamento**: "Paga la caparra di X € e conferma" probabilmente basta (art. 51 c. 2; CGUE C-249/21). Più sicuro: "Prenota con obbligo di pagare X €". Da decidere con l'avvocato.
- **Specifica approvazione**: sul solo clic come approvazione delle clausole (art. 1341 c. 2) la giurisprudenza non è uniforme. La seconda casella resta prova di conoscenza, non garanzia.
- **Fiscale**: "detratta dal conto" avvicina la caparra a un acconto, con il rischio di dover certificare l'incasso al pagamento online (Interpello AdE n. 95/2022). Domanda per il commercialista.
- **Catering e ristorante nell'art. 59 lett. n**: interpretazione prevalente, da confermare con l'avvocato.
