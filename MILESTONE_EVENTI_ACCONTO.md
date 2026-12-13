# Milestone: eventi con menu a prezzo fisso e acconto

Stato: **da sviluppare** (solo pianificata, nessun codice scritto).

## Obiettivo

Per le serate con menu particolare (es. 50 € a persona) il cliente prenota online e versa un acconto (default 30% del totale) che blocca il posto. Se disdice entro il termine, l'acconto viene rimborsato; dopo, viene trattenuto. Chi prenota un tavolo normale nella data di un evento viene invitato a prenotare il menu.

Esempio: 2 persone × 50 € = 100 € → acconto 30 €.

## Decisioni aperte (da confermare con il cliente)

| # | Decisione | Proposta |
|---|---|---|
| 1 | Metodo di pagamento | Stripe Checkout (carta, Apple Pay, Google Pay, eventualmente Satispay) |
| 2 | Percentuale acconto | 30%, impostabile per evento |
| 3 | Termine di rimborso | 48–72 ore prima dell'evento, impostabile per evento |
| 4 | Dopo il termine | Acconto trattenuto, scritto chiaro prima del pagamento |
| 5 | Posti limitati | Sì: massimo coperti per evento, chiusura automatica |
| 6 | Evento annullato dal locale | Rimborso totale con bottone in Gestione |
| 7 | Pagamento non completato | Posto tenuto 15–30 minuti, poi si libera |
| 8 | No-show | Acconto trattenuto, saldo in sala |
| 9 | Commissioni Stripe (~1,5% + 0,25 €) | Da decidere: assorbite o sul prezzo |
| 10 | Tavolo normale nelle sere evento | Solo avviso, oppure nascosto se la sera è solo menu evento |

## Da fare fuori dal codice (cliente)

- [ ] Account Stripe con dati attività (P.IVA, IBAN, documento)
- [ ] Chiavi API Stripe (poi variabili d'ambiente su Vercel e `.env.example`)
- [ ] Testi delle condizioni (acconto, penale, termine di disdetta): **da approvare**, non inventati
- [ ] Commercialista: registrazione fiscale degli acconti
- [ ] Privacy policy e condizioni di vendita aggiornate
- [ ] Nuovi messaggi WhatsApp approvati da Meta (aggiungerli a `MESSAGGI_META.md`)

## Fasi di sviluppo

### Fase 1: evento completo in Gestione (senza pagamenti)
- [ ] `EventSettings`: data e ora evento, prezzo a persona, % acconto, termine rimborso, posti massimi, descrizione menu
- [ ] Catena dati: `types.ts` → `schemas.ts` → `seed.ts` → form admin (`SettingsForm.tsx`)

### Fase 2: pagina evento e avvisi
- [ ] Pagina dedicata all'evento (menu, prezzo, regole, posti rimasti)
- [ ] Avviso nel wizard normale quando la data coincide con un evento: "Vuoi prenotare per il menu?"
- [ ] Etichetta "Evento" sul giorno nel calendario
- [ ] Riga sull'evento nel WhatsApp del tavolo normale
- [ ] (opzionale) blocco del tavolo normale nelle sere solo-menu

### Fase 3: pagamento con Stripe (modalità test)
- [ ] `Booking`: collegamento all'evento, totale, acconto, stato pagamento, id pagamento (`schema.sql` + migrazione)
- [ ] Stati pagamento: `in attesa → pagato → rimborsato / trattenuto`
- [ ] Tabella pagamenti per lo storico
- [ ] Wizard con riepilogo acconto e checkbox condizioni obbligatoria
- [ ] Redirect a Stripe Checkout e pagina di ritorno
- [ ] Webhook Stripe (fonte di verità): pagamento riuscito, sessione scaduta, rimborso; idempotente
- [ ] Controllo capienza al momento del pagamento, non solo all'apertura della pagina

### Fase 4: disdetta e rimborso
- [ ] Pagina privata `/prenotazione/<token>`: acconto, scadenza rimborso, bottone disdici
- [ ] Rimborso automatico entro il termine, trattenuta oltre
- [ ] Rimborso manuale e annullamento evento in Gestione

### Fase 5: Gestione e notifiche
- [ ] Elenco prenotazioni evento con colonna pagamento
- [ ] Totale incassato e coperti per evento
- [ ] WhatsApp ed email: conferma con pagamento, promemoria, rimborso eseguito, evento annullato

### Fase 6: collaudo
- [ ] Prova end-to-end con carte di test Stripe
- [ ] Verifica su cellulare (320–430 px)
- [ ] Passaggio in produzione
- [ ] Aggiornare README, design system, `.env.example`, sezione Vercel

## Rischi

- Rimborsi: accredito deciso dalla banca (5–10 giorni).
- Doppie prenotazioni: capienza da verificare al pagamento.
- Modifiche dopo il pagamento (persone, data): all'inizio non online, il cliente chiama il locale.
