# Prometeo Fine Dining — sito web

Sito del ristorante **Prometeo Fine Dining** (Via Michele Torraca 10, Matera): home emozionale, menu con foto, prenotazione tavoli in 4 tocchi, pagina privata del cliente per modificare o annullare e **app “Prometeo Gestione”** per lo staff (installabile, con notifiche push).

**Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · Motion · Supabase (database, login admin, foto) · Web Push (`web-push`) · Vercel.

## Avvio in locale

```bash
npm install
npm run dev        # http://localhost:3000
```

Senza variabili Supabase il sito gira in **modalità demo locale**: i dati stanno in `data/local-db.json` (creato al primo salvataggio, cancellalo per tornare ai dati iniziali) e le foto in `public/uploads/`.
Area di gestione: <http://localhost:3000/gestore-prometeo-2026> · password di sviluppo `prometeo` (o `ADMIN_PASSWORD`).
L'indirizzo non è linkato da nessuna parte del sito e non è in `robots.txt`: chi non lo conosce non lo trova (la vera protezione resta la password / l'utente Supabase). `/admin` non esiste più.

Per le notifiche push in locale servono le chiavi VAPID in `.env.local` (vedi `.env.example`): `npx web-push generate-vapid-keys`.

> Gli script npm chiamano `node …/next` direttamente perché il percorso della cartella contiene `&` (“A & C HOLDING”), che rompe i comandi `.cmd` di Windows.

## Collegare Supabase

1. Crea un progetto su [supabase.com](https://supabase.com) (regione **EU – Frankfurt**, per il GDPR).
2. **SQL Editor** → incolla ed esegui tutto `supabase/schema.sql` (tabelle, sicurezza RLS, funzioni di prenotazione e modifica atomiche, dispositivi per le notifiche, bucket foto `media`).
   **Database già creato con una versione precedente?** Esegui, in ordine e una volta sola, i file di `supabase/migrations/` che non hai ancora eseguito: `2026-10-13_app-gestione.sql` (stato “rifiutata”, link privato del cliente, tabella `push_devices`, funzione `change_booking`), poi `2026-10-14_whatsapp.sql` (tabella `whatsapp_messages`), poi `2026-10-15_error-logs.sql` (tabella `error_logs`, Log errori), poi `2026-10-16_coperti-per-servizio.sql` (posti per servizio, modifica che resta confermata), poi `2026-10-17_gruppi-fino-al-servizio.sql` (gruppi fino a 1000 persone invece di 60), poi `2026-10-18_link-corto.sql` (link corto del cliente `/p/K7M2QX9T`), poi `2026-10-19_modifiche-cliente.sql` (colonna `guest_change`: in Gestione si vede in chiaro cosa ha modificato il cliente), poi `2026-10-25_promozioni-compleanni.sql` (colonna `promotion` sulle prenotazioni, tabella `birthdays` dei consensi agli auguri), poi `2026-10-26_link-compleanno.sql` (link personale `/auguri/<codice>` e offerta di compleanno sulla prenotazione), poi `2026-10-28_menu-traduzioni.sql` (colonna `tr` di categorie e piatti: le traduzioni del menu), poi `2026-12-13_prenotazioni-evento.sql` (colonna `event_id` sulle prenotazioni, capienza per evento e blocco “Solo menu evento” in `create_booking`). Si possono rilanciare senza danni.
3. **Project Settings → API Keys**: copia URL, *publishable key* e *secret key* in `.env.local` (vedi `.env.example`).
4. Carica menu e impostazioni iniziali: `npm run seed:supabase`
5. **Authentication → Users → Add user**: crea l'utente del ristorante (email + password).
   Poi in **SQL Editor** abilitalo all'area admin:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-del-ristorante@esempio.it';
   ```
   Senza questa riga il login risponde “Questo account non è abilitato all'area riservata”. Per abilitare in un colpo tutti gli utenti creati: `insert into public.admins (user_id) select id from auth.users on conflict do nothing;`
   **Sessione**: chi entra resta collegato (cookie di 400 giorni, rinnovato a ogni apertura dell'app; Supabase non fa scadere le sessioni se non si attivano i limiti di sessione del piano Pro). Le notifiche arrivano al dispositivo anche se si esce.
6. **Authentication → Sign In / Providers**: disattiva *Allow new users to sign up* (gli admin si creano solo a mano).

## Pubblicare su Vercel

> Prima Supabase, poi Vercel: online i dati **devono** stare su Supabase (su Vercel i file non si possono scrivere, la modalità demo locale non funziona).
>
> **Il sito mostra il menu di esempio e in Gestione ogni salvataggio dà errore?** Mancano su Vercel le variabili di Supabase (punto 4): aggiungile e fai **Redeploy**.

1. Completa **Collegare Supabase** (sopra), compreso `npm run seed:supabase` e l'utente admin.
2. Su [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → `fedele02/PrometeoBook` (collega l'account GitHub se richiesto).
3. Nella schermata di import: Framework **Next.js** (rilevato da solo), Root Directory `./`, Build/Install command **lasciati di default**.
4. Apri **Environment Variables** e aggiungi, per *Production, Preview e Development*:

   | Nome | Valore |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | chiave *publishable* (`sb_publishable_…`) |
   | `SUPABASE_SECRET_KEY` | chiave *secret* (`sb_secret_…`) — mai pubblicarla |
   | `NEXT_PUBLIC_SITE_URL` | per ora `https://<progetto>.vercel.app`, poi il dominio definitivo |
   | `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | notifiche push dell'app Gestione: `npx web-push generate-vapid-keys` (le stesse in locale e online, altrimenti i telefoni vanno ricollegati) |
   | `VAPID_SUBJECT` | `mailto:` con l'email del ristorante (contatto per i servizi push di Google/Apple) |
   | `YCLOUD_API_KEY`, `YCLOUD_WHATSAPP_FROM`, `YCLOUD_WEBHOOK_SECRET` | messaggi WhatsApp automatici ai clienti (vedi *Messaggi WhatsApp automatici*); senza, l'app apre WhatsApp con il messaggio pronto |
   | `RESEND_API_KEY`, `BOOKING_NOTIFY_EMAIL`, `BOOKING_FROM_EMAIL` | facoltative, email a ogni prenotazione |
   | `NEXT_PUBLIC_GOOGLE_TAG_ID`, `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL`, `NEXT_PUBLIC_GTM_ID` | facoltative, tag di Google Ads e Google Tag Manager (`GTM-NN7ZDD77`) dopo il consenso (vedi *Google Ads*); senza, niente banner e niente Google |
   | `CRON_SECRET` | una stringa lunga a caso (es. `openssl rand -hex 32`): protegge i cron (Supabase sempre attivo, auguri di compleanno) |
   | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | caparra degli eventi pagata con Stripe (vedi *Caparra degli eventi con Stripe*); senza, gli eventi con caparra si prenotano solo per telefono |

5. **Deploy**. Alla fine apri l'indirizzo `*.vercel.app` e prova: home, menu, una prenotazione, accesso a `/gestore-prometeo-2026` con l'utente Supabase, installazione dell'app e notifica di prova (Notifiche e app → Invia una prova).
6. **Dominio**: Project → Settings → **Domains** → aggiungi il dominio e imposta i DNS indicati da Vercel presso il registrar. Poi aggiorna `NEXT_PUBLIC_SITE_URL` con il dominio e fai **Redeploy** (Deployments → ⋯ → Redeploy).
7. In Supabase → Authentication → **URL Configuration** imposta *Site URL* al dominio definitivo.
8. Solo ora scarica e stampa il **QR del menu** da Gestione → Menu (punta a `NEXT_PUBLIC_SITE_URL/qr`).

**Regione**: `vercel.json` fa girare il server a Francoforte (`fra1`), vicino al database Supabase (EU): ogni lettura dal database impiega pochi millisecondi invece di attraversare l'oceano. Se il progetto Supabase fosse in un'altra regione, cambia `regions` di conseguenza.

Ogni `git push` su `main` pubblica automaticamente una nuova versione. Le pagine pubbliche sono statiche e si rigenerano da sole quando l'admin salva una modifica.

### Sito di prova (branch `test`)

Una copia del sito su un **indirizzo separato**, da far vedere al cliente prima di pubblicare: codice del branch `test`, **database di test**, Stripe in **sandbox**, nessun WhatsApp ai clienti veri. Il sito principale (`main`) non cambia.

1. **Database di test**: un secondo progetto Supabase (il piano gratuito ne ammette due). Nel suo SQL Editor si esegue `supabase/schema.sql`, poi si crea l'utente admin come nel progetto reale. In `.env.local` si aggiungono `TEST_SUPABASE_URL` e `TEST_SUPABASE_SECRET_KEY` del progetto di test e si lancia `npm run copy:test`. Lo script copia dal sito reale impostazioni, eventi, promozioni e menù. **Non** copia prenotazioni, compleanni e messaggi dei clienti, e il database reale viene solo letto.
2. **Branch**: `git push origin test`. Vercel crea un deploy *Preview* con l'indirizzo `…-git-test-….vercel.app`. In Settings → Domains si può collegare un sottodominio al branch `test`, es. `test.prometeofinedining.it` (record CNAME dal registrar).
3. **Variabili** (Settings → Environment Variables): le stesse di Production, ma per l'ambiente **Preview** (si possono limitare al solo branch `test`) vanno cambiate queste:

   | Nome | Valore su Preview |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` | quelle del progetto Supabase **di test** |
   | `NEXT_PUBLIC_SITE_URL` | l'indirizzo del sito di prova |
   | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | chiave `sk_test_…` e webhook **sandbox** verso `https://<indirizzo di prova>/api/stripe/webhook` |
   | `YCLOUD_API_KEY`, `YCLOUD_WHATSAPP_FROM`, `YCLOUD_WEBHOOK_SECRET` | **vuote**: nessun WhatsApp parte (l'app apre WhatsApp col testo pronto) |
   | `NEXT_PUBLIC_GOOGLE_TAG_ID`, `NEXT_PUBLIC_GTM_ID` | **vuote**: le visite di prova non contano su Google Ads |
4. **Accesso del cliente**: Settings → Deployment Protection. I Preview chiedono il login Vercel: va disattivato per il branch `test`, oppure si condivide un link d'accesso.
5. Il sito di prova non si fa trovare da Google (`robots.txt` e `noindex` quando `VERCEL_ENV` non è `production`). I cron girano solo su Production.

Approvato tutto: si fa il merge di `test` su `main`, si esegue la migrazione sul database **reale** e su Production si mettono le chiavi Stripe live.

### Supabase sempre attivo (cron di Vercel)
Il piano gratuito di Supabase mette in pausa il database dopo 7 giorni senza attività. `vercel.json` fa chiamare a Vercel, ogni giorno alle 6:00 UTC, `/api/cron/keepalive`, che fa una piccola lettura sul database: niente servizi esterni. Si vede in Vercel → Project → **Settings → Cron Jobs** (lì c'è anche *Run* per provarlo). Con `CRON_SECRET` impostato risponde solo a Vercel.

### Notifica email delle prenotazioni (facoltativa)
Crea un account [Resend](https://resend.com), verifica il dominio e imposta `RESEND_API_KEY`, `BOOKING_NOTIFY_EMAIL`, `BOOKING_FROM_EMAIL`. È un'aggiunta alle notifiche push: l'app si aggiorna da sola appena arriva una notifica (e comunque ogni 60 secondi).

### Icona e nome nei risultati di Google
Google mostra accanto al risultato l'icona del sito e il nome “Prometeo Fine Dining”. Le icone nascono tutte da `src/app/icon.svg`: `npm run assets:favicon` crea `src/app/favicon.ico` (16/32/48 px, all'indirizzo `/favicon.ico` che Google cerca sempre), `src/app/icon1.png` (192 px, multiplo di 48 come chiede Google), `src/app/apple-icon.png` (180 px) e `public/logo.png` (512 px, il logo nei dati strutturati della home insieme al nome del sito). Se cambi il logo, cambia `icon.svg` e rilancia il comando.

Google aggiorna l'icona solo quando ripassa sulla home, di solito da qualche giorno a qualche settimana. Per accelerare: [Google Search Console](https://search.google.com/search-console) → aggiungi la proprietà `prometeofinedining.it` (verifica con il record DNS) → *Controllo URL* → `https://www.prometeofinedining.it/` → **Richiedi indicizzazione**. Nello stesso pannello invia la sitemap `https://www.prometeofinedining.it/sitemap.xml`.

### Google Ads

Il tag di Google e il banner dei cookie si attivano solo con `NEXT_PUBLIC_GOOGLE_TAG_ID` o `NEXT_PUBLIC_GTM_ID`: senza, il sito non carica nulla da Google, non mostra il banner e l'informativa dice che non ci sono strumenti pubblicitari.

1. In Google Ads: **Obiettivi → Conversioni → Riepilogo → Nuova azione di conversione → Sito web**, una sola azione “Prenotazione”, poi **Installa il tag manualmente**. Dal codice si copiano l'ID `AW-…` e, dallo snippet dell'evento, l'etichetta dopo la barra (`send_to: 'AW-…/etichetta'`).
2. Su Vercel: `NEXT_PUBLIC_GOOGLE_TAG_ID` e `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL`, poi **Redeploy** (le variabili `NEXT_PUBLIC_` entrano nel build).
3. **Google Tag Manager** (contenitore `GTM-NN7ZDD77`): su Vercel `NEXT_PUBLIC_GTM_ID=GTM-NN7ZDD77`, poi **Redeploy**. Si carica con lo stesso consenso del tag di Google Ads (stesso banner, mai sui link personali) e riceve la modalità di consenso con Analytics sempre negato. **Nel contenitore mettete solo tag Google descritti nell'informativa**: se aggiungete Analytics, Meta o altri strumenti vanno aggiornati banner e informativa (`CookieNotice.tsx`) e alzato `CONSENT_VERSION`. Se il contenitore contiene anche il tag Google Ads, togliete uno dei due per non contare due volte le conversioni. Quando una prenotazione viene inviata il sito manda a Tag Manager l'evento `prenotazione_inviata` (senza dati del cliente), utilizzabile come attivatore. I link verso `/prenotazione/<token>` ricaricano la pagina intera, così Tag Manager non resta attivo sulle pagine private.
4. Prova: apri il sito in una finestra anonima con il blocco annunci spento, **Accetta**, invia una prenotazione. Google Ads può metterci qualche ora ad aggiornare lo stato.

Come funziona (`src/lib/google-tag.ts`, `src/components/site/CookieConsent.tsx`): solo sito pubblico, non Gestione né menu al tavolo (`/qr`). Il tag parte **solo dopo il consenso** (modalità di consenso *di base*, nessun ping prima), quindi chi rifiuta non viene contato. Il banner segue il par. 7.1 delle linee guida del Garante del 10/6/2021: X che continua senza cookie, Rifiuta e Accetta uguali, Informativa e Personalizza (misurazione e annunci personalizzati separati, entrambi non spuntati). Se cambiano finalità o terze parti, alza `CONSENT_VERSION` in `src/lib/google-tag.ts`: il banner torna a tutti. Su cellulare non ostacola la prenotazione (regole in fondo a `globals.css`). La conversione scatta quando una prenotazione o richiesta viene inviata, senza importo e senza dati del cliente. Su `/prenotazione/<token>`, `/p/<codice>` e `/auguri/<codice>` il tag non invia nulla, nemmeno la conversione, perché gtag.js manda sempre l'URL reale del browser (quindi le prenotazioni fatte dal link di compleanno non si contano); le stesse pagine hanno `Referrer-Policy: no-referrer` (`next.config.ts`). La scelta dura 6 mesi e si cambia da **Preferenze cookie** nel piè di pagina.

## Mappa del codice (graphify)

Il grafo del progetto è in `graphify-out/` (`graph.html` da aprire nel browser, `GRAPH_REPORT.md`, `graph.json`).
- Dopo modifiche al codice: `graphify update .` (lo fa anche l'hook post-commit).
- Dopo modifiche ai documenti: `/graphify . --update` in Claude Code.
- Domande sul codice: `graphify query "come funziona la prenotazione?"`.
Le regole per Claude (aggiornare grafo, README, design system e modello dati a ogni modifica) sono in `CLAUDE.md`.

## App “Prometeo Gestione” (area di gestione)

Indirizzo: `/gestore-prometeo-2026`. Solo questa sezione è un'app installabile: il sito dei clienti non ha manifest né service worker.

**Installazione**
- **Android / computer (Chrome, Edge)**: banner “Installa l'app” in cima, oppure *Notifiche e app → Installa l'app*.
- **iPhone**: Safari → Condividi → *Aggiungi alla schermata Home* (Apple non permette un pulsante; la guida passo passo è in *Notifiche e app*). Su iPhone le notifiche funzionano **solo** dall'app installata (iOS 16.4+).
- Icona: logo Prometeo + “GESTIONE” (disegnata in Penpot, esportata in `design/app-icon/`), schermate di avvio nere per gli iPhone. Per rigenerare tutte le immagini: `npm run assets:app`.

**Notifiche** (Web Push, senza pulsanti: un tocco apre l'app sulla prenotazione giusta). Si attivano per dispositivo in *Notifiche e app*, dove si sceglie anche cosa ricevere:

| Evento | Esempio |
|---|---|
| Nuova richiesta dal sito | *Nuova richiesta · Mario Rossi* — 4 persone · sab 18 ott, ore 21:00 (cena) |
| Il cliente modifica | *Modificata · Giulia Bianchi* — ore 20:00 → 20:30 · 2 → 3 persone · Da riconfermare |
| Il cliente annulla | *Annullata · Luca Esposito* — Il cliente ha annullato: 6 posti liberati |
| Un collega accetta, rifiuta, annulla o aggiunge una telefonica | arriva agli **altri** dispositivi, non a chi l'ha fatto |

Il numero sull'icona dell'app (dove il sistema lo supporta) e sulla scheda *Richieste* = richieste ancora da decidere. Le visite precedenti del cliente si vedono **solo nell'app**, mai nelle notifiche.

| Sezione | Cosa si fa |
|---|---|
| **Prenotazioni** | giorno scelto con titolo e stato del servizio; fila dei **soli giorni con prenotazioni** (coperti e richieste in attesa) + calendario per gli altri; coperti per pranzo/cena con grafico per fascia oraria (arancio quando è quasi pieno); richieste del giorno con **Accetta / Rifiuta**; “In sala” in timeline con dettagli, storico, chiama/WhatsApp, annulla; prenotazione telefonica (+) |
| **Richieste** | tutte le richieste da confermare, raggruppate per giorno, filtri Tutte / Oggi / Prossimi giorni |
| **Clienti** | storico per numero di telefono: prenotazioni, coperti, annullate o rifiutate, date; **Compleanni in arrivo** (30 giorni: auguri inviati o “Invia a mano”); nella scheda del cliente il compleanno con “Togli dagli auguri” |
| **Menu** | categorie e piatti: foto (ridimensionate nel browser, anche scattate dal telefono), descrizione, prezzo, allergeni UE, vegetariano/vegano/senza glutine, “firma dello chef” (in home), nascondi, esaurito, ordine |
| **Locale e orari** | in cima i link a **Promozioni** e **Eventi** (vedi sotto); avviso in cima al sito, orari con più turni, chiusure straordinarie, regole prenotazioni (coperti per servizio, conferma automatica fino a N persone, intervallo, preavviso), contatti, testi, recensioni |
| **Notifiche e app** | installazione, notifiche su questo dispositivo, cosa ricevere, dispositivi collegati, notifica di prova, esci |
| **Log errori** | solo per chi entra con un'email che inizia per `debiasi` (sviluppatore): ogni errore del sito e di Gestione — server (pagine, API, azioni, proxy), browser dei visitatori, errori gestiti (notifiche, WhatsApp, email, foto) — con percorso, dettagli e stack; filtro per tipo, errore di prova, svuota. Si cancellano da soli dopo 30 giorni (cron giornaliero). Non salva mai cookie, password o dati dei moduli |

**Accetta / Rifiuta.** Lo staff non modifica le prenotazioni (lo fa solo il cliente): risponde. Con YCloud collegato il messaggio al cliente parte da solo (vedi *Messaggi WhatsApp automatici*); altrimenti *Accetta* apre WhatsApp con la conferma già scritta (con il link per modificare o annullare) e *Rifiuta* apre la card con la scelta tra *Messaggio standard* (non dà motivi) e *Scrivo io il messaggio*, poi WhatsApp.

## Messaggi WhatsApp automatici (YCloud)

Il cliente riceve **da solo**, dal numero WhatsApp del ristorante, quattro messaggi: *richiesta ricevuta* (appena prenota dal sito), *conferma* (quando lo staff tocca Accetta, anche per le telefoniche se si lascia l'opzione attiva), *richiesta non accettata* (Rifiuta: senza motivo né dettagli, solo il nome del cliente) e *annullata* (quando lo staff annulla una prenotazione; senza WhatsApp automatico il pulsante “Annulla e avvisa” apre WhatsApp con il messaggio già scritto). Ogni messaggio è **in italiano e in inglese nello stesso messaggio** e dà del **Lei** (“Gentile / Dear Mario Rossi, … la Sua prenotazione è confermata. / Your booking is confirmed.”), con data, ora e persone in comune alle due lingue. Modelli `prenotazione_*_bi_v1`, testi leggibili in `MESSAGGI_META.md`: vanno **approvati dal cliente** e inviati a Meta con `npm run whatsapp -- templates`; finché Meta non li approva, l’invio automatico fallisce e l’app propone l’invio a mano. Il numero resta anche nell'app **WhatsApp Business** sul telefono (modalità *coexistence*): lì si vedono anche i messaggi automatici e si risponde ai clienti come sempre.

**Costi**: piano YCloud *Free* (0 €), più quanto fa pagare Meta per ogni messaggio automatico (modelli *utility*, circa 2–3 centesimi in Italia; verificare il listino Meta). I messaggi scritti a mano dall'app restano gratuiti.

**Finché non è collegato** l'app funziona come prima: Accetta / Rifiuta aprono WhatsApp con lo stesso messaggio già scritto. In ogni momento si può spegnere da *Gestione → Locale e orari → Messaggi WhatsApp automatici*.

### Attivazione (una volta)

1. Il numero del ristorante deve essere su **WhatsApp Business** (app aggiornata) e in uso da qualche settimana.
2. Su [ycloud.com](https://www.ycloud.com) crea l'account (piano Free) e collega il numero esistente scegliendo **“WhatsApp Business App coexistence”**: la procedura si conferma dall'app sul telefono con un QR code. Aggiungi su Meta il metodo di pagamento per i messaggi.
3. YCloud → Developers → **API Keys**: crea una chiave.
4. In `.env.local` (e poi su Vercel) imposta `YCLOUD_API_KEY`, `YCLOUD_WHATSAPP_FROM` (il numero, es. `+39333…`) e `NEXT_PUBLIC_SITE_URL` con il **dominio definitivo** (i link nei messaggi vengono fissati da Meta).
5. `npm run whatsapp -- check` → controlla chiave e numero.
6. `npm run whatsapp -- templates` → invia a Meta i modelli (i 4 delle prenotazioni + gli auguri di compleanno, categoria *marketing*; quelli già inviati vengono saltati) (testi in `src/lib/whatsapp/templates.ts`, riportati in `MESSAGGI_META.md`, *da approvare* col cliente prima di inviarli). Meta li approva di solito entro 24 ore: ricontrolla con `check`.
7. Dopo il deploy: `npm run whatsapp -- webhook` → registra `https://<dominio>/api/whatsapp/webhook` e stampa il secret: mettilo in `YCLOUD_WEBHOOK_SECRET` su Vercel e fai **Redeploy**. Senza webhook i messaggi partono lo stesso, ma l'app non sa se sono stati consegnati o letti e chi risponde STOP agli auguri non viene tolto. **Webhook registrato prima degli auguri?** Rilancia `npm run whatsapp -- webhook`: aggiunge le risposte dei clienti (STOP) all'endpoint esistente, il secret non cambia.
8. Facoltativo: `npm run whatsapp -- test +39…` manda una prova (messaggio reale, a pagamento).
9. Su Supabase esegui una volta `supabase/migrations/2026-10-14_whatsapp.sql` (tabella `whatsapp_messages`).

### Come si vede nell'app

- La card della richiesta dice “Il cliente riceve la risposta su WhatsApp in automatico”; *Rifiuta* mostra l'anteprima esatta del messaggio standard, che non dà motivi. *Scrivo io il messaggio* resta a mano (Meta permette l'invio automatico solo di testi approvati).
- Aprendo una prenotazione in *In sala* si vedono i messaggi inviati e il loro stato: in invio, inviato ✓, consegnato ✓✓, letto ✓✓.
- **Se un messaggio non parte o non arriva** (numero senza WhatsApp, modello non approvato, YCloud non raggiungibile…): la prenotazione resta valida, lo staff riceve una notifica push e nell'app compare **“Invia a mano”** con il testo già pronto.
- Tutto passa dal server: la chiave YCloud non arriva mai al browser; il webhook accetta solo richieste firmate da YCloud (`YCloud-Signature`, HMAC-SHA256, scarto oltre 5 minuti).

## Menu al tavolo (QR)

`/qr` è il menu per chi è già seduto: niente tasti di prenotazione, niente barra “Chiama/Prenota”, non indicizzato da Google.
Il QR da stampare si scarica da **Gestione → Menu** (PNG o SVG per la tipografia). Generarlo **dopo** aver impostato `NEXT_PUBLIC_SITE_URL` con il dominio definitivo.
Il menu pubblico `/menu` ha un solo invito a prenotare, in fondo alla pagina.

## Traduzione del menu (inglese)

Da **Gestione → Menu → Traduzione inglese**. Il riquadro mostra quanti testi sono tradotti, quanti mancano e quanti sono *da rivedere*; nella lista ogni piatto senza inglese ha l'etichetta `EN` barrata, `EN ↻` se è da rivedere.

1. **Esporta** scarica un solo file (`prometeo-menu-en-<data>.json`) con dentro le **istruzioni per l'AI** (inglese britannico, fedele all'italiano, niente ingredienti aggiunti o tolti, nomi tipici lasciati in italiano, numeri invariati, lunghezze massime, dubbi spiegati in italiano) e, per ogni categoria e piatto, il testo italiano e il campo inglese da compilare. Se una parte è già tradotta si sceglie *solo i testi nuovi o modificati* oppure *tutto il menu*.
2. Il file si allega a **Claude o ChatGPT** scrivendo solo “Segui le istruzioni contenute nel file e restituiscimi il file tradotto.” (c'è il tasto Copia). L'AI restituisce lo stesso file con l'inglese compilato.
3. **Importa** carica il file (o il testo, se l'AI ha risposto in chat) e, **prima di salvare**, mostra ogni traduzione accanto all'italiano. Quelle con un **dubbio dell'AI** o un problema trovato dai controlli (numeri diversi dall'italiano, testo troppo lungo, campo mancante o aggiunto, descrizione non tradotta, italiano cambiato dopo l'esportazione) vanno **confermate una per una** dall'operatore, che può anche correggerle lì. Le altre sono già spuntate e si possono togliere o modificare.

**Controlla** mostra tutto il menu con italiano e inglese affiancati (filtri *Da tradurre* / *Da rivedere*) e un tasto **Modifica** su ogni voce; **Apri il menu in inglese sul sito** apre `/en/menu` in una nuova scheda.

**Il menu inglese per i clienti**: `/en/menu` (sito) e `/en/qr` (tavolo), con il selettore **IT · EN** sotto il titolo; dove manca la traduzione si vede l'italiano. Il **QR stampato resta uno solo** (`/qr`): chi lo apre con il telefono in un'altra lingua va da solo su `/en/qr` (`src/proxy.ts`, dall'intestazione *Accept-Language*), e la scelta fatta col selettore viene ricordata (cookie `lang`). Allergeni ed etichette (vegetariano, piccante…) sono tradotti nel codice (`src/lib/catalog.ts`), i testi fissi delle pagine del menu in `src/lib/i18n.ts`. Sono in inglese anche le informative `/en/privacy` e `/en/cookie`, con lo stesso selettore; per ora intestazione, gran parte del piè di pagina e prenotazione del sito restano in italiano.

L'import scrive **solo** i testi inglesi: prezzi, allergeni, foto e testi italiani non vengono mai toccati, e il server ricontrolla tutto. Ogni traduzione ricorda da quale italiano è stata fatta: se poi si cambia l'italiano, il piatto diventa *da rivedere* (nella scheda del piatto, sezione **Inglese**, si corregge oppure si conferma “va bene così”). Istruzioni per l'AI e controlli: `src/lib/menu-i18n.ts`.

## Eventi (locandina, menù, prenotazione)

*Gestione → Locale e orari → Eventi* (`/gestore-prometeo-2026/locale/eventi`; il vecchio `/locale/evento` rimanda qui): si possono avere **più eventi insieme** (es. Menù di Natale e Menù di Capodanno), fino a 20. Non serve nessuna migrazione per gli eventi in sé: stanno nelle impostazioni (`jsonb`, campo `events`); un vecchio `event` già salvato diventa il primo della lista (`withEvents` in `src/lib/event.ts`). Per la prenotazione serve la migrazione `2026-12-13_prenotazioni-evento.sql` (vedi *Collegare Supabase*).

Ogni evento ha: **locandina** (anche verticale, fino a 2400 px), titolo, una riga di dettagli, **menù scritto** in italiano e inglese (facoltativo, scritto dal ristorante: il sito non aggiunge nulla), **Dal / Al** (i giorni in cui l'evento si vede sul sito, estremi compresi), **serate** (le date in cui si svolge davvero, anche dopo l'ultimo giorno di pubblicazione), **servizio** (solo pranzo, solo cena o pranzo e cena), prezzo a persona (vuoto = non indicato), coperti massimi per pranzo e cena (0 = nessun limite), l'indirizzo `/eventi/<slug>`, popup e barra. In Gestione ogni evento ha lo stato (in corso, programmato, concluso, spento, incompleto), si può duplicare (copia spenta e senza serate, per l'anno dopo), riordinare ed eliminare; il form avvisa se il locale è chiuso in una serata o se due eventi sono attivi sullo stesso giorno e servizio.

**Sul sito** (le pagine sono in cache: il controllo della data, fuso di Roma, lo fa il browser, `useEventLive` / `useLiveEvents` in `EventPoster.tsx`):
- **Home**: sotto la foto di copertina, una **hero** con locandina, titolo, serata, servizio, prezzo, conto alla rovescia e i pulsanti “Scopri il menù” e “Prenota il tuo posto”; con 2 o più eventi è una striscia a scorrimento con frecce e indicatori (`EventHero.tsx`). “Posti limitati” compare solo se è impostato un massimo di coperti; il sito non inventa mai i posti rimasti.
- **Popup** all'ingresso: uno solo, per l'evento con la serata più vicina, solo in home, una volta a visita per evento (`sessionStorage`), dopo la scelta sui cookie.
- **Barra in cima**: ruota ogni 5 s tra gli eventi con la barra accesa (pausa su hover e focus, ferma con movimento ridotto); l'**Avviso** di *Locale e orari* ha sempre la precedenza. Tocco → pagina dell'evento.
- **Sopra il menu** `/menu` e `/en/menu` (non in `/qr`): con un evento la card con locandina, con 2 o più una lista di card.
- **Pagina `/eventi/<slug>`** (e `/en/eventi/<slug>`): locandina con zoom, serate, servizio, prezzo, menù scritto, pulsante “Prenota” fisso in basso su cellulare. Evento concluso: resta raggiungibile con “Evento concluso”; spento o senza locandina: 404. Le pagine sono nella sitemap.
- **Zoom** (`src/components/event/EventPoster.tsx`): schermo intero con il file originale; pizzico, doppio tocco, tasti + e − (5×), trascinamento.

**Prenotazione per evento**: `/prenota?evento=<slug>` parte con evento, data e servizio già scelti (una sola serata è preselezionata, con più serate si sceglie tra le date dell'evento; con “pranzo e cena” si sceglie il servizio). Orari solo nel servizio dell'evento, **nessuna promozione**, coperti massimi per evento e servizio controllati nel database (“Evento al completo”). Un evento **senza caparra** segue il flusso normale (richiesta/conferma dello staff, verifica WhatsApp del numero); un evento **con caparra** si paga online con Stripe (sezione seguente). Online il cliente può solo **annullare** una prenotazione evento; per modificarla chiama il locale. In Gestione la prenotazione ha l'etichetta “Prenotazione evento · titolo”.

### Caparra degli eventi con Stripe

Per ogni evento, in Gestione → Eventi: **Caparra, % del menù** (0 = nessuna caparra; un evento nuovo propone 30%, gli eventi salvati prima restano a 0) e **Rimborso se disdicono** *N* giorni prima della serata (1–60, proposta 2). Serve il prezzo a persona. Il form mostra un esempio calcolato (“2 persone × 50 € = 100 € → caparra 30 € online, 70 € da pagare in sala…”).

Si chiama sempre **caparra confirmatoria** (art. 1385 c.c., scelta del cliente; da confermare col commercialista).

**Il cliente**:
1. Nell'ultimo passo del wizard l'**email è obbligatoria**: lì Stripe manda la ricevuta.
2. Il **telefono non viene verificato** su WhatsApp e il modulo lo dice.
3. Il riquadro *Caparra confirmatoria* mostra:
   - il menù (prezzo × persone), la caparra da pagare ora e quanto resta da pagare al ristorante;
   - le condizioni in vista, non in piccolo: la caparra non è un costo in più ed è detratta dal conto; rimborso se si disdice entro il giorno indicato (alle 23:59), dopo resta al ristorante; nessun rimborso se si viene in meno; tavolo prenotato solo a pagamento riuscito; numero non verificato;
   - la versione inglese a un tocco (“In English”).
4. Una **casella obbligatoria**, in italiano con l'inglese sotto, fa accettare le condizioni; data e ora dell'accettazione restano sulla prenotazione (`payment.terms_at`).
5. Il pulsante dice “Paga la caparra di 30 € e conferma” e porta alla pagina di pagamento di **Stripe**: carta, Apple Pay e Google Pay, con lingua automatica e le condizioni ripetute in italiano e inglese sotto il pulsante. I dati della carta non passano mai dal sito.
6. **I posti sono tenuti 30 minuti** mentre paga: la prenotazione è in stato *in attesa di pagamento*, lo staff non riceve nulla e il cliente nessun WhatsApp.
7. **Pagato** → torna su `/prenotazione/<token>` con “Pagamento riuscito: la prenotazione è confermata” e il riepilogo della caparra. La prenotazione diventa **confermata**, lo staff riceve “Nuova prenotazione · caparra 30 € pagata” e il cliente il WhatsApp di conferma.
8. **Non pagato** → con “indietro” su Stripe la pagina dice “Pagamento non completato”, con l'orario fino a cui i posti restano tenuti, “Paga la caparra di 30 €” (riapre la stessa pagina Stripe) e “Annulla”. Passati i 30 minuti la prenotazione si chiude da sola e i posti tornano liberi.
9. Se riprova dallo stesso numero per lo stesso servizio, il pagamento lasciato a metà viene chiuso prima. Un indirizzo può aprire al massimo 4 pagamenti in mezz'ora, e online si prenotano con caparra al massimo 20 persone (oltre, per telefono): nessuno può tenere bloccata una serata con pagamenti mai completati.
10. **Disdetta dalla pagina del cliente**, fino al preavviso minimo: entro il termine la caparra viene **rimborsata** su Stripe in automatico (5–10 giorni lavorativi per l'accredito); dopo resta al ristorante (*trattenuta*). Prima di confermare la pagina dice quale dei due casi si applica, in italiano e inglese. Un evento prenotato quando il termine è già passato lo dice già nel riepilogo prima del pagamento.

**Stripe è la fonte di verità.** La prenotazione si conferma quando Stripe dice che il pagamento è riuscito:
- dal **webhook** `/api/stripe/webhook`, che risponde solo a richieste con firma Stripe valida, lette sul corpo grezzo;
- oppure quando il cliente torna sulla sua pagina, che chiede lo stato direttamente a Stripe.

Ogni passaggio può arrivare due volte senza effetti:
- lo stato cambia solo da quello atteso;
- la sessione e il rimborso hanno una chiave di idempotenza, quindi lo stesso rimborso non parte mai due volte.

Un pagamento conferma solo la prenotazione per cui è stato aperto, e solo se la sessione e l'importo esatto in euro coincidono. Un pagamento che non corrisponde, o arrivato per una prenotazione che non esiste più, viene rimborsato da solo.

Se cliente e staff annullano nello stesso istante, decide il database: vince uno solo dei due. Se il rimborso su Stripe non riesce, la prenotazione torna com'era.

Gli importi li calcola solo il server, in centesimi, e restano salvati sulla prenotazione com'erano al momento della prenotazione: cambiare prezzo o percentuale dell'evento non tocca chi ha già pagato.

I pagamenti in sospeso scaduti si chiudono:
- con il webhook `checkout.session.expired`;
- all'apertura di Gestione;
- con il cron giornaliero (`keepalive`).

Un rimborso fatto a mano dalla Dashboard Stripe arriva con `charge.refunded` e segna la caparra come rimborsata.

**In Gestione**:
- Ogni prenotazione evento mostra la caparra: “Caparra 30 € pagata · da incassare in sala 70 € · rimborsabile fino a…”, oppure rimborsata o trattenuta.
- Chi sta ancora pagando è in un riquadro a parte, “Stanno pagando la caparra”: non conta nei coperti e non è una richiesta.
- Per annullare una prenotazione con caparra pagata lo staff deve scegliere, con una seconda conferma, “Annulla e rimborsa la caparra” oppure “Annulla e trattieni la caparra” (no-show o disdetta oltre il termine). Una prenotazione con caparra pagata non si può eliminare, così il pagamento resta tracciato.
- Ogni evento mostra prenotazioni pagate, coperti, caparre incassate e quanto resta da incassare in sala.
- **“Annulla la serata e rimborsa tutte le caparre”** (decisione 6: se annulla il locale, rimborso totale) chiede la serata e una conferma esplicita. Annulla tutte le prenotazioni di quell'evento in quella serata, rimborsa ogni caparra, chiude i pagamenti in corso e avvisa i clienti su WhatsApp (o prepara i messaggi da inviare a mano). L'evento non viene spento da solo.

**Senza Stripe configurato** un evento con caparra resta visibile ma si prenota solo per telefono: la pagina evento e il wizard mostrano “Per prenotare questo evento chiamaci” con il numero del ristorante, e Gestione avvisa nel form.

**Attivazione**:
1. **Database**: eseguire `supabase/migrations/2026-12-19_caparra-eventi.sql` (contiene anche quella del 13/12).
2. **Chiavi**: da Stripe → Sviluppatori → Chiavi API, copiare la chiave segreta in `STRIPE_SECRET_KEY` (`sk_test_…` in sandbox, `sk_live_…` dal vivo).
3. **Webhook**: in Stripe → Sviluppatori → **Webhook** → *Aggiungi endpoint*, impostare:
   - URL `https://<dominio>/api/stripe/webhook`;
   - eventi `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired` e `charge.refunded`.

   Il *Signing secret* (`whsec_…`) va in `STRIPE_WEBHOOK_SECRET`. Sandbox e account live hanno webhook e chiavi separati.
4. **Metodi di pagamento** (Impostazioni → Pagamenti → Metodi di pagamento): attivi solo **Carte, Apple Pay, Google Pay**. Dal vivo va registrato il dominio in *Domini delle modalità di pagamento* per Apple Pay.
5. **Prova in locale** senza Supabase: in sandbox, con la carta `4242 4242 4242 4242`, una data futura e un CVC qualsiasi. In locale il webhook non arriva, a meno di usare `stripe listen`. La pagina del cliente conferma comunque il pagamento chiedendolo a Stripe.

**Solo menu evento** (interruttore per evento): nelle serate dell'evento e **solo nel suo servizio** non si accettano prenotazioni normali (il pranzo di un evento a cena resta prenotabile). Il calendario del sito segna quei giorni (“Evento”, bordo e puntino dorati); toccandoli compare la scheda dell'evento con “Vedi evento del giorno” e “Prenota il menù”. Il blocco c'è in tre punti: interfaccia, azione del server e funzione SQL `create_booking` (le telefoniche dello staff passano). Le prenotazioni normali già presenti restano valide: in Gestione → Prenotazioni un avviso “Tavoli normali in serate solo menù” le elenca, senza messaggi automatici né cancellazioni. Per gli eventi **senza** il flag il wizard normale mostra un invito non bloccante “Quella sera c'è «Titolo»: vuoi prenotare il menù?”.

## Promozioni e compleanni

*Gestione → Locale e orari → Promozioni e compleanni* (`/gestore-prometeo-2026/locale/promozioni`; sul telefono resta attiva la scheda Locale).

**Promozioni (sconti come su TheFork).** Ogni promozione ha nome, sconto (1–90%), periodo dal giorno X al giorno Y (calendario: tocca il primo e l'ultimo giorno), giorni della settimana (tutti o solo alcuni), orario (*tutto il giorno* oppure *dalle X alle Y*, orario di arrivo, estremi compresi) e **condizioni** scritte dal ristorante. Si può spegnere senza cancellarla. Il calendario in alto mostra lo sconto più alto di ogni giorno.
- Sul sito: nel calendario i giorni con promozione hanno “−20%” in verde, negli orari l'etichetta compare solo sugli orari validi; prima di scegliere l'ora il cliente legge nome, orari e condizioni (solo delle promozioni che valgono davvero su almeno un orario), e prima di confermare “Sconto −20% su questa prenotazione”. Riepilogo e pagina del cliente mostrano sconto e condizioni.
- Se due promozioni valgono per lo stesso orario vince lo sconto più alto. Lo sconto viene **salvato sulla prenotazione** com'era al momento della prenotazione: cambiare o cancellare la promozione non lo toglie a chi ha già prenotato. Se il cliente sposta giorno o ora, vale lo sconto del nuovo orario (o nessuno: la pagina lo avvisa prima di salvare); se cambia solo persone o note, lo sconto resta.
- Le prenotazioni telefoniche prendono lo stesso sconto del sito per quel giorno e ora. In Gestione lo sconto compare come “−20%” nella riga e, aperta la prenotazione o nella richiesta, con nome e condizioni.

**Auguri di compleanno (marketing, GDPR art. 6.1.a).** Con l'interruttore acceso il modulo di prenotazione mostra il riquadro facoltativo *Il tuo compleanno*: solo **giorno e mese** (mai l'anno) e una casella di consenso **separata**, mai già spuntata e non necessaria per prenotare (testo in `src/lib/birthday.ts`). Data senza spunta o spunta senza data = messaggio d'errore, la prenotazione non parte finché non si sistema. Il consenso è salvato per numero di telefono nella tabella `birthdays`, con il testo esatto e la data; si rinnova a ogni prenotazione con la casella spuntata ed è separato dalle prenotazioni (cancellarle non lo toglie).
- Ogni giorno alle 09:00 UTC il cron `/api/cron/birthdays` manda il modello `auguri_compleanno_bi_v3` (italiano + inglese, col Lei) *N* giorni prima del compleanno (impostabile, 0–14) con l'offerta scritta in Gestione nelle due lingue (max 60 caratteri ciascuna), il telefono del ristorante e **tutte le condizioni**: giorni validi scritti per esteso, una sola prenotazione, salvo disponibilità e conferma, documento con la data di nascita, non cumulabile né convertibile in denaro. **Offerta e giorni si fissano quando parte il messaggio** (colonna `invite_terms`): cambiarli in Gestione vale solo per gli auguri successivi; una volta sola per compleanno; chi dà il consenso a ridosso del compleanno li riceve lo stesso finché resta un giorno prenotabile; il 29 febbraio diventa 28 negli anni non bisestili. Senza offerta o senza telefono in *Locale e orari* non parte nulla; senza YCloud il link si crea comunque e in *Clienti → Compleanni in arrivo* lo staff invia gli auguri a mano con il testo pronto.
- **Link personale** `/auguri/<codice>` (pulsante del messaggio, 8 caratteri come il link corto, stessa protezione contro i tentativi): apre la prenotazione con nome e numero già compilati e i soli giorni ammessi: dal compleanno −X al compleanno +X (*Giorni prenotabili col link*, 0–14), giorni aperti e prenotabili; con X = 0 solo il compleanno; se il compleanno è un giorno di chiusura si aggiungono il primo giorno aperto prima e il primo dopo. Il cliente sceglie persone (fino ai coperti del servizio) e orario come sempre, ma la prenotazione è **sempre una richiesta**: la conferma lo staff in Gestione, qualunque sia il numero di persone (niente conferma automatica, e se il cliente la modifica torna da confermare). Se il compleanno è un giorno di chiusura la pagina lo dice (“…il giorno del tuo compleanno, il ristorante è chiuso: puoi festeggiare con noi in uno di questi giorni”) e mostra quel giorno come “chiuso”. **Le promozioni non valgono**: la prenotazione salva l'offerta di compleanno (`birthday_offer`) e in Gestione ha l'etichetta “Compleanno” con “prima verificare un documento con la data di nascita”. Finché il cliente non invia la prenotazione, in Gestione non c'è nulla; la pagina del link, se riaperta, dice se è ancora una richiesta o già confermata. Un link = una prenotazione; se viene annullata il link torna valido; scade dopo l'ultimo giorno ammesso. Il cliente può spostarla solo tra i giorni del link. Per telefono lo staff prende la prenotazione come sempre.
- Chi risponde **STOP** (anche “basta”, “cancellami”, “unsubscribe”) viene tolto subito (webhook); lo staff può toglierlo da *Clienti* (“Togli dagli auguri”). Dopo **24 mesi** senza una nuova prenotazione con la casella spuntata la data viene cancellata dal cron.
- Costi: i messaggi *marketing* costano più degli *utility* (indicativamente 5–7 centesimi l'uno in Italia, verificare il listino Meta).

## Come funziona la prenotazione

1. **Persone** → 2. **Giorno** (Oggi / Domani / calendario, giorni chiusi disattivati) → 3. **Orario** → 4. **Nome e telefono (WhatsApp)**.

Le regole si impostano in *Gestione → Locale e orari* (salvate nel database):

| Prenotazione dal sito | Cosa succede |
|---|---|
| il servizio non ha più posti per quelle persone | **rifiutata subito**: “Siamo spiacenti, siamo al completo” (gli orari di quel servizio non si possono scegliere) |
| fino a *Conferma automatica fino a* persone | **confermata subito**: il riepilogo dice “Prenotazione confermata, ti aspettiamo”; con YCloud parte il WhatsApp di conferma; lo staff riceve “Nuova prenotazione · confermata in automatico” |
| oltre, fino ai *coperti massimi per servizio* | **richiesta** (“Da confermare”): lo staff accetta o rifiuta. Non c'è un limite per gruppo: si può prenotare fino a tutti i posti del servizio |

**Coperti massimi per servizio**: un limite per il pranzo (orari prima delle 17:00) e uno per la cena (dalle 17:00) di ogni giorno, a qualunque ora del servizio: es. 40 = 20 tavoli da 2. Contano le prenotazioni *da confermare* e *confermate*. Le prenotazioni telefoniche inserite dallo staff non hanno limite (decide lo staff).
Stati: *da confermare* → *confermata* oppure *rifiutata*; *annullata* se annulla il cliente o lo staff.
Il server ricontrolla tutto: orari validi, chiusure, capienza. La funzione SQL `create_booking` blocca il servizio durante l'inserimento, così due clienti non possono prendere gli ultimi posti nello stesso istante.
Regole per numero di telefono (scritto in qualsiasi formato: `+39 333…`, `0039…`, `333 …`): **una sola prenotazione attiva a pranzo e una a cena per giorno**, e al massimo 4 richieste in 24 ore (anti-spam, insieme al campo nascosto).

**Verifica del numero su WhatsApp** (solo con i messaggi automatici attivi): per un **numero nuovo** il sito tiene il posto, manda subito il messaggio WhatsApp (conferma o richiesta ricevuta) e aspetta la risposta di WhatsApp per **al massimo 20 secondi**, leggendo sia il webhook sia YCloud direttamente (`verifyGuestPhone` in `src/lib/whatsapp/index.ts`). Il cliente vede una rotellina con “Verifico la disponibilità del tavolo…” e, dopo 2,5 secondi, “In attesa della risposta del ristorante…” / “Attendi qualche secondo, non chiudere la pagina.”
- **Consegnato** → prenotazione valida, come sempre (di solito pochi secondi).
- **“Il numero non risulta su WhatsApp”** → la prenotazione viene cancellata, il campo telefono diventa rosso e un popup chiede di correggerlo. Chi non usa WhatsApp **non può prenotare online**: il popup lo invita a chiamare il ristorante (primo telefono di *Locale e orari*, o il secondo se il primo è vuoto). Sul cellulare c'è il pulsante “Chiama il ristorante” (apre il telefono); su tablet e computer compare “Chiama al numero …”. Dopo 10 numeri rifiutati in 15 minuti dallo stesso indirizzo il sito chiede di riprovare più tardi.
- **Qualsiasi altro problema** (YCloud non raggiungibile, credito, modello non approvato) **o nessuna risposta entro 20 secondi** → la prenotazione è valida e lo staff riceve l'avviso come prima: un guasto non fa mai perdere una prenotazione.
- **Numeri già noti** (a cui un messaggio è già stato consegnato, o inseriti dallo staff in una telefonica; riconosciuti in qualsiasi formato, `+39`, `0039` o senza prefisso): nessuna attesa. Non si verificano le prenotazioni col link di compleanno, le modifiche del cliente e le telefoniche.
- Tempi misurati sui messaggi reali del ristorante (ott–nov 2026, 15 messaggi): “non su WhatsApp” arriva dopo 8,5–11 s, “consegnato” dopo ~14 s (mediana). Il limite è `VERIFY_WAIT_MS`; la pagina `/prenota` ha `maxDuration = 60`.
- Verifica che il numero **esista su WhatsApp**, non che sia di chi prenota.
- Se la connessione cade durante l'attesa (es. telefono bloccato), il cliente legge “Connessione interrotta. La prenotazione potrebbe essere arrivata: controlla WhatsApp o chiamaci prima di riprovare.” (**da approvare**): il server finisce comunque la verifica.

**Pagina del cliente**: nei messaggi WhatsApp il link è corto, `/p/K7M2QX9T` (8 caratteri senza 0/O e 1/I, oltre mille miliardi di combinazioni; dopo 10 codici sbagliati in 15 minuti lo stesso indirizzo riceve solo “non trovata”). Lo stesso indirizzo esiste anche come `/prenotazione/<codice segreto lungo>` (riepilogo dopo la prenotazione, link già inviati). Nessuno dei due è l'id della prenotazione: aprono solo quella prenotazione e passano dal server, mai dal database direttamente. La pagina torna anche su `/prenota` dallo stesso telefono. Nel messaggio inviato a mano il testo dice “usa il link qui sotto” (con YCloud è un pulsante). Il cliente vede lo stato e può **modificare** giorno, ora, persone e note (resta confermata se le persone rientrano nella conferma automatica, e riceve di nuovo la conferma su WhatsApp; altrimenti torna “da confermare”) o **annullare**, fino al preavviso minimo impostato in *Locale e orari*; dopo, la pagina invita a chiamare.

## Struttura

```
src/app/(site)/        home, menu, prenota (+ server actions), privacy e cookie (anche /en, testi in src/components/legal/)
src/app/(site)/prenotazione/[token]/  pagina privata del cliente
src/app/gestore-prometeo-2026/        app Gestione: login, prenotazioni, richieste, clienti, menu, locale, notifiche (+ server actions)
public/gestore-prometeo-2026/         manifest, service worker (sw.js), icone e schermate di avvio dell'app
src/components/        home, menu, booking, admin, site (header, footer), logo vettoriale
src/lib/data/          repository: supabase.ts (produzione) | local.ts (demo)
src/lib/time.ts        orari, turni e disponibilità (fuso Europe/Rome)
src/lib/events.ts      cosa succede a una prenotazione → testo della notifica (push.ts la invia)
src/lib/messages.ts    valori e testo dei messaggi WhatsApp (uguale per invio automatico e a mano)
src/lib/whatsapp/      modelli Meta (templates.ts), client YCloud, invio e webhook
src/app/api/whatsapp/  webhook YCloud (stato dei messaggi)
src/app/api/cron/      cron di Vercel: Supabase sempre attivo + pulizia del log errori (keepalive), auguri di compleanno (birthdays)
src/lib/promotions.ts  regole delle promozioni (sito, server e Gestione usano le stesse)
src/lib/event.ts       eventi multipli: stato, giorni visibili, serate, servizi, solo-menu, avvisi
src/lib/event-booking.ts  prenotazione per evento: controlli, capienza, blocco solo-menu
src/components/event/  hero, popup, barra, lista sopra il menu, pagina evento e zoom della locandina
src/lib/birthday.ts    consenso, date, giorni del link e calcolo degli auguri di compleanno
src/lib/birthday-booking.ts  link personale /auguri/<codice>: stato del link e giorni di una prenotazione di compleanno
src/lib/guess-guard.ts limite ai codici sbagliati (link /p/ e /auguri/) e ai pagamenti aperti per indirizzo
src/lib/deposit.ts     caparra: importi, termine di rimborso e testi IT/EN delle condizioni (da approvare)
src/lib/payments.ts    Stripe Checkout: apertura, conferma, scadenza, rimborso (solo server)
src/app/api/stripe/    webhook Stripe (pagamento riuscito, sessione scaduta, rimborso)
src/lib/errors.ts      log errori: src/instrumentation.ts (server), src/instrumentation-client.ts → /api/log-error (browser), logError() (errori gestiti)
src/lib/pwa.ts         percorso, nome e immagini dell'app Gestione
supabase/schema.sql    database (nuova installazione) · supabase/migrations/ per i database esistenti
design/app-icon/       icona dell'app esportata da Penpot
scripts/               seed Supabase, immagini dell'app (make-app-assets.ts), icone del sito (make-favicons.ts), mappa (make-map.ts), configurazione YCloud (whatsapp.ts)
```

## Da dove vengono i contenuti

| Contenuto | Fonte |
|---|---|
| Logo (mano + fiamma, scritta PROMETEO) | logo ufficiale della pagina Facebook, vettorializzato (`src/components/logo-paths.ts`) |
| Locandina del Menù Degustazione (`public/img/evento-menu-degustazione.webp`), titolo e dettagli del primo evento (data, ora, prezzo, copiati dalla locandina) | immagine inviata dal ristorante su WhatsApp il 12/11/2026; visibile dal 12 al 19 novembre, poi si toglie da sola (valori iniziali in `src/lib/seed.ts`, il ristorante li cambia da Gestione → Eventi) |
| Menù scritto, prezzo, serate, servizio e coperti massimi di ogni evento | scritti dal ristorante in Gestione → Eventi (il seed non ha menù: nessun piatto o prezzo inventato) |
| Foto della sala, dello chef e dei piatti | pagina Facebook del ristorante; foto dell'esterno e dell'ingresso da TheFork |
| “Accendi il gusto”, “Prometeo donò il fuoco agli uomini, noi abbiamo donato loro il gusto.”, “Percorsi di sapori”, “Cucina tradizionale rivisitata” | post e pagina Facebook |
| “Cucina · Dono · Origine · Sapore” | scritta sulla porta d'ingresso (foto TheFork) |
| “Tradizione rubata alla fiamma. Eccellenza servita al palato.” | menu cartaceo (foto TheFork) |
| Antipasti e prezzi | menu cartaceo; primi e prezzi da TheFork |
| Descrizioni di tonno, cime di rapa, filetto, cannolo, sporcamuss, tagliatelle, capuntini, cuore di baccalà, polpo | testi dei post Facebook (leggermente accorciati) |
| Telefoni ed email | pagina Facebook (sezione Informazioni) e locandina di Ferragosto |
| Nomi inglesi dei 14 allergeni | testo inglese del Regolamento UE 1169/2011, allegato II |
| Traduzioni inglesi del menu | preparate con l'AI dal file esportato, confermate dallo staff all'import |
| Partita IVA (footer e informativa privacy, modificabile da Gestione → Locale e orari → Contatti) | comunicata dal titolare; da confrontare con la visura camerale |
| Voto 9,8/10 e 392 recensioni, km 0, tavoli all'aperto, cani ammessi, opzioni vegetariane | TheFork |
| Estratti di recensioni (Annalisa P., Cosimo L., Rossana R.) | Tripadvisor, giugno–settembre 2026 — da verificare e aggiornare dall'admin |
| Domande frequenti | risposte basate sui servizi indicati su TheFork e sul funzionamento del sito |
| Mappa della sezione “Dove siamo” | immagine statica da OpenStreetMap (© OpenStreetMap contributors, ODbL), servita dal sito: nessun cookie di terze parti. Si rigenera con `npm run assets:map` (`scripts/make-map.ts`); il pulsante apre il “Link Google Maps” impostato dall'admin |

Testi scritti da noi (da far approvare al cliente): la descrizione della sala, i testi della sezione prenotazione, le didascalie delle foto e la frase del footer “Ti aspettiamo sotto la nostra luna.” (modificabile dall'admin).
**Da approvare anche**: i testi del banner dei cookie in italiano e inglese e le informative privacy e cookie in italiano e inglese (`src/components/site/CookieConsent.tsx`, `src/components/legal/`), il riepilogo dopo la richiesta (“Questa è una richiesta di prenotazione, non ancora confermata…”) e dopo la conferma automatica (“Prenotazione confermata… ti aspettiamo”), il messaggio “Siamo spiacenti, siamo al completo”, la FAQ sui gruppi (“Sì, anche online: per i gruppi più numerosi la prenotazione è una richiesta…”), i testi della pagina del cliente, i 4 messaggi WhatsApp automatici in italiano e inglese, con il Lei, e il messaggio degli auguri di compleanno (`MESSAGGI_META.md` / `src/lib/whatsapp/templates.ts`), la nota sotto il telefono (“Numero straniero? Tocca la bandiera.”), le istruzioni per l'AI nel file di traduzione del menu (`src/lib/menu-i18n.ts`), le traduzioni inglesi del menu (le prepara l'AI, le conferma lo staff all'import), i testi fissi del menu inglese e le etichette inglesi dei piatti (es. “Km 0” → “Locally sourced”) in `src/lib/i18n.ts` e `src/lib/catalog.ts`, il consenso WhatsApp e il consenso agli auguri di compleanno nel modulo di prenotazione (`src/lib/birthday.ts`), la sezione WhatsApp, la sezione Auguri di compleanno e la sezione Cookie dell'informativa privacy, la nota sotto il calendario sui giorni in promozione e i testi delle notifiche (`src/lib/events.ts`).

## Design

- Direzione presa dal materiale del ristorante: nero, oro del logo, capitali “romane” (Cinzel) come l'insegna, testo sans (Hanken Grotesk), linee sottili con la fiamma.
- **Mobile first**: verificato su 320×568, 360×640, 360×780, 375×667, 390×844, 412×915, 430×932, telefono in orizzontale, tablet e desktop.
- I “Percorsi di sapori” sul telefono sono un percorso orizzontale da sfogliare (pattern *Horizontal Scroll Journey*), su desktop si alternano a destra e sinistra.
- Skill di design **UI UX Pro Max** installata in `.claude/skills/ui-ux-pro-max`; il design system è in `design-system/prometeo-fine-dining/MASTER.md` (generato dalla skill e adattato al brand, con le scelte scartate e il perché).
- Animazioni con **Motion** (`src/components/motion/Reveal.tsx`): fade + slide-up e stagger, rispettano “riduci movimento”.
- Home tutta scura con toni alternati (`ink` / `ink-2`), niente salti chiaro/scuro; carta chiara solo nella pagina Prenota.
- Lighthouse mobile (build di produzione, rete 4G simulata): Accessibilità, Best practice e SEO 100 su home, menu e prenota; Performance 85–92 a seconda della pagina e del giro (LCP reale misurato 0,2–0,3 s).

## Da completare con il cliente

- **Orari di apertura**: non sono pubblicati da nessuna parte, quelli attuali (mar–dom 12:30–15:00 e 19:30–23:00, lunedì chiuso) sono **indicativi** → Gestione → Locale e orari.
- **Prezzi mancanti**: i piatti presi dai post Facebook non hanno prezzo; vanno aggiunti dall'admin.
- **Allergeni**: lasciati volutamente vuoti, li deve indicare la cucina piatto per piatto (sul sito compare “chiedi al personale”).
- **Instagram** se esiste un profilo.
- **Privacy**: `src/components/legal/PrivacyNotice.tsx` è un modello: la P.IVA c'è già (dalle impostazioni), manca la ragione sociale dell'azienda.
- **Google Tag Manager**: elencare quali tag contiene il contenitore `GTM-NN7ZDD77`; l'informativa dice che carica solo i tag di Google Ads descritti. Testo del paragrafo su Tag Manager **da approvare**.
- **Google Ads**: far rileggere banner e informativa a chi segue la privacy del ristorante **prima** di impostare `NEXT_PUBLIC_GOOGLE_TAG_ID` (vedi *Google Ads*). Da controllare: nomi e durate dei cookie nell'informativa (presi da fonti non di Google) e la ragione sociale.
- **Testi WhatsApp e notifiche**: approvare i messaggi di conferma/rifiuto e il riepilogo della richiesta (vedi sopra).
- **Verifica del numero**: testi scritti da noi, **da approvare**: “Verifico la disponibilità del tavolo…”, “In attesa della risposta del ristorante…”, “Attendi qualche secondo, non chiudere la pagina.” e il popup “Numero di telefono non valido” con “Il numero è giusto ma non usi WhatsApp? Chiamaci e prenotiamo noi per te.” (vedi *Come funziona la prenotazione*). Funziona solo con il webhook YCloud registrato in produzione (punto 7 dell'attivazione).
- **Email per le notifiche push**: mettere l'email del ristorante in `VAPID_SUBJECT`.
- **WhatsApp automatico**: attivare YCloud seguendo *Messaggi WhatsApp automatici* (numero su WhatsApp Business da qualche settimana, modelli approvati da Meta) ed eseguire `supabase/migrations/2026-10-14_whatsapp.sql`.
- **Privacy e YCloud**: chiedere a YCloud il contratto per il trattamento dei dati (DPA, GDPR) e completare l'informativa.
- **Promozioni e compleanni**: eseguire `supabase/migrations/2026-10-25_promozioni-compleanni.sql`; le promozioni (sconti, orari, condizioni) e l'offerta di compleanno le decide e le scrive il ristorante in Gestione, il sito non ne inventa nessuna; eseguire anche `2026-10-26_link-compleanno.sql`; modello degli auguri `_v3` inviato a Meta il 26/10/2026 (`_v2` ritirato: non scriveva i giorni validi), in attesa di approvazione come gli altri 4 (`npm run whatsapp -- check`); webhook per lo STOP già aggiornato. Approvare col cliente la regola del documento d'identità e il testo della pagina `/auguri/`.
- **Traduzione del menu**: eseguire `supabase/migrations/2026-10-28_menu-traduzioni.sql` prima di usare Esporta/Importa; poi far tradurre il menu e far rileggere le traduzioni a qualcuno del ristorante (soprattutto ingredienti e allergeni).
- **Eventi**: eseguire `supabase/migrations/2026-12-19_caparra-eventi.sql` su Supabase (contiene anche `2026-12-13_prenotazioni-evento.sql`) prima di usare le prenotazioni evento (poi provare una prenotazione evento e il blocco “Solo menu evento”: la funzione SQL non è stata ancora eseguita su un database reale). Locandine, titoli, dettagli, menù, prezzi e serate li carica e li scrive il ristorante. Etichette e messaggi fissi scritti da noi, **da approvare**: “Prenota il tuo posto”, “Scopri il menù”, “Scopri l'evento”, “Posti limitati” e la sua nota, conto alla rovescia (“È oggi”, “Mancano N giorni”), “Evento concluso”, “Pranzo / Cena / Pranzo e cena”, il pannello “Per questa sera è disponibile solo il menù «Titolo»” con “Vedi evento del giorno” e “Prenota il menù”, l'invito “Quella sera c'è «Titolo»: vuoi prenotare il menù?”, “Evento al completo”, “Per modificare la prenotazione di un evento chiamaci.”, “Tavoli normali in serate solo menù” e le etichette del carosello (in `src/components/event/eventText.ts` e `src/components/booking/EventBits.tsx`). Controllare su cellulare (320–430 px) hero, calendario e barra fissa dell'evento.
- **Caparra: condizioni legali e spostamento delle serate** (`MILESTONE_CAPARRA_CONDIZIONI.md`):
  - eseguire `supabase/migrations/2026-12-20_condizioni-spostamenti.sql` dopo quella del 19/12 (spostamenti delle serate, registro delle accettazioni non modificabile, nuovi messaggi);
  - inserire **ragione sociale e REA** in Gestione → Locale e orari;
  - attivare l'**invio email** con Resend: è la conferma con il testo completo delle condizioni richiesta dall'art. 51 c. 7 del Codice del Consumo;
  - far approvare all'avvocato le condizioni (`/condizioni-prenotazione`, `/en/booking-terms`, testo in `src/lib/legal/`) e ai commercialisti la parte fiscale;
  - inviare a Meta i tre modelli WhatsApp degli eventi.

  In Gestione, ogni evento ha la pagina **Partecipanti**, da cui si sposta o si annulla una serata con il motivo, e i clienti scelgono sulla loro pagina tra nuova data e rimborso.
- **Caparra (Stripe)**:
  - **Testi da approvare** con il cliente e il commercialista: le condizioni della caparra in italiano e inglese, il riquadro della pagina evento e il nome stesso “caparra confirmatoria” (`src/lib/deposit.ts`, `src/components/event/EventPage.tsx`). Restano scritti da noi e **da approvare**: la casella di accettazione, i messaggi della pagina del cliente (“Pagamento riuscito…”, “Pagamento non completato…”, rimborso/trattenuta), “Per questo evento si prenota per telefono” e i testi della caparra in Gestione.
  - **Punto aperto**: il caso del locale che annulla. L'art. 1385 c.c. prevede il doppio della caparra; il sito rimborsa la caparra intera e la formula va decisa con il commercialista.
  - **Commissioni Stripe**: decidere se assorbirle (decisione 9).
  - **Attivazione**: account Stripe dal vivo intestato al ristorante (P.IVA, IBAN, documento), chiavi e webhook live su Vercel, dominio per Apple Pay.
  - **WhatsApp**: la conferma e l'annullamento usano i modelli attuali, che non parlano della caparra. Un modello con caparra e saldo in sala va scritto e approvato da Meta.
  - **Ricevuta**: quella di Stripe non è un documento fiscale; la registrazione degli incassi va chiesta al commercialista.
- **Messaggi WhatsApp delle prenotazioni evento**: tre modelli nuovi in bozza in `MESSAGGI_META.md`, sezione “Eventi con caparra”: conferma con caparra, serata spostata e serata annullata. Vanno approvati dal cliente e poi da Meta. Fino ad allora la conferma usa il modello normale. Quando il cliente annulla da solo non parte nessun WhatsApp: l'esito resta sulla pagina della prenotazione.
- **Diritti sulle foto**: sono foto pubblicate dal ristorante; confermare con il cliente che si possano usare sul sito (e chi ne è l'autore).
