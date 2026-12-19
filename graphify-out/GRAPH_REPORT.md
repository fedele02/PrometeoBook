# Graph Report - PrometeoBook  (2026-12-19)

## Corpus Check
- 189 files · ~146,184 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 1502 nodes · 5158 edges · 108 communities (71 shown, 37 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `699eafe4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EventManager.tsx
- time.ts
- BookingWizard.tsx
- Eventi: vetrina e poster
- Gestione menu
- index.ts
- guest-email.ts
- messages.ts
- Config Next e cookie
- Azioni admin e validazione
- Azioni di prenotazione
- Script YCloud
- auguri/[code]/page.tsx
- MenuPages.tsx
- Consenso cookie e Google tag
- Immagini app
- Stripe webhook e pagamenti
- romeNow
- deposit.ts
- serviceLabel
- Bandiere telefono
- birthday.ts
- TypeScript config
- Milestone: fasi e decisioni
- Icons.tsx
- types.ts
- Login admin
- Regole di progetto
- Icona app Gestione
- Design system: componenti
- Modelli Meta WhatsApp
- PromotionsManager.tsx
- Emblem
- package.json
- Milestone: eventi e Stripe
- README: architettura
- errori/page.tsx
- pwa.tsx
- Notifiche push
- Dipendenze runtime
- Log errori dal browser
- MenuEditor.tsx
- Fasi di sviluppo (sul branch `test`)
- templates.ts
- Dipendenze di sviluppo
- Script npm
- Seed Supabase
- event.ts
- consents.ts
- Flusso di prenotazione (docs)
- EventPage.tsx
- copy-to-test.ts
- Modello auguri_compleanno_bi_v3 (marketing)
- Migrazione app gestione
- Errori client
- Migrazione WhatsApp
- Migrazione promozioni
- (panel)/menu/page.tsx
- Migrazione prenotazioni evento
- schema.sql
- vercel.json
- Direzione di design
- event-booking.ts
- Migrazione log errori
- PostCSS
- Apple touch icon
- Icona app
- Components (Button, Navbar, Mobile bar, 
- Motion Rules (fade+slide-up, stagger, re
- event-change.ts
- make-map.ts
- NotificationsPanel.tsx
- (panel)/layout.tsx
- Admin Area (Prenotazioni, Menu, Locale e orari)
- (site)/page.tsx
- ManageBooking.tsx
- 2026-12-20_condizioni-spostamenti.sql
- telHref
- site.ts
- Calendar.tsx
- clienti/page.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 78 edges
2. `formatDateLong()` - 76 edges
3. `logError()` - 61 edges
4. `BookingWizard()` - 60 edges
5. `romeNow()` - 52 edges
6. `react` - 44 edges
7. `requireAdmin()` - 42 edges
8. `capitalize()` - 42 edges
9. `addDays()` - 40 edges
10. `base()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Fase C · Conferma del numero e rifiniture` --references--> `ok()`  [INFERRED]
  MILESTONE_CAPARRA_CONDIZIONI.md → scripts/whatsapp.ts
- `Fase D · Pubblicazione (solo dopo l'approvazione)` --references--> `test()`  [INFERRED]
  MILESTONE_CAPARRA_CONDIZIONI.md → scripts/whatsapp.ts
- `Modello: più eventi` --references--> `serviceLabel()`  [INFERRED]
  MILESTONE_EVENTI_ACCONTO.md → src/lib/time.ts
- `Fase 3: pagamento con Stripe (modalità test)` --references--> `Booking`  [INFERRED]
  MILESTONE_EVENTI_ACCONTO.md → src/lib/types.ts
- `Fasi di sviluppo (sul branch `test`)` --references--> `test()`  [INFERRED]
  MILESTONE_CAPARRA_CONDIZIONI.md → scripts/whatsapp.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Documenti allineati a ogni modifica: README, design system, grafo, modello dati** — claude_propagation_rule, readme, design_system_prometeo_fine_dining_master, claude_graphify_rules, claude_data_model_chain [EXTRACTED 1.00]
- **App icon composition: logo mark + wordmark + palette** — design_app_icon_icon_1024_hand_flame_logo, design_app_icon_icon_1024_gestione_wordmark, design_app_icon_icon_1024_gold_on_black_palette [EXTRACTED 1.00]
- **Gestione brand lockup composition** — design_app_icon_lockup_1024_hand_flame_mark, design_app_icon_lockup_1024_gestione_wordmark, design_app_icon_lockup_1024_gold_brand_color [EXTRACTED 1.00]
- **Set dei modelli WhatsApp bilingue da approvare con Meta** — messaggi_meta_tpl_richiesta_ricevuta, messaggi_meta_tpl_confermata, messaggi_meta_tpl_non_accettata, messaggi_meta_tpl_annullata, messaggi_meta_tpl_auguri_compleanno, messaggi_meta_approval_workflow [EXTRACTED 1.00]
- **Flusso caparra evento: wizard, Stripe Checkout, webhook, pagina cliente** — milestone_stripe_checkout, milestone_stripe_webhook_truth, milestone_booking_confirmed_only_when_paid, milestone_refund_policy, readme_stripe_deposit, src_lib_payments, src_lib_deposit [INFERRED 0.85]

## Communities (108 total, 37 thin omitted)

### Community 0 - "EventManager.tsx"
Cohesion: 0.21
Nodes (23): uploadImageAction(), NotFound(), Editor(), EventBookings(), EventItem(), EventManager(), newId(), SERVICES (+15 more)

### Community 1 - "time.ts"
Cohesion: 0.06
Nodes (96): acceptBookingAction(), AnswerResult, cancelBookingAction(), declineBookingAction(), deleteBookingAction(), Detail(), BookingsBoard(), Capacity() (+88 more)

### Community 2 - "BookingWizard.tsx"
Cohesion: 0.12
Nodes (36): AppliedPromo(), BirthdayLinkProps, BirthdayOffer(), BookingWizard(), Consent(), Done(), EventByPhone(), isPhoneDevice() (+28 more)

### Community 3 - "Eventi: vetrina e poster"
Cohesion: 0.20
Nodes (33): motion, EventBanner(), EventHero(), EventsAboveMenu(), EventActions(), EventPosterZoom(), EventPopup(), markSeen() (+25 more)

### Community 4 - "Gestione menu"
Cohesion: 0.11
Nodes (29): ExportModal(), FIELD_LABEL, ImportModal(), Option(), ReviewFilter, Row, RowCard(), Section() (+21 more)

### Community 5 - "index.ts"
Cohesion: 0.11
Nodes (30): GET(), POST(), metadata, SettingsPage(), dueOccurrence(), newShortCode(), advances(), alertStaff() (+22 more)

### Community 6 - "guest-email.ts"
Cohesion: 0.28
Nodes (12): button(), content(), esc(), GuestEmailKind, p(), sendGuestEmail(), cancelledText(), day() (+4 more)

### Community 7 - "messages.ts"
Cohesion: 0.18
Nodes (17): BirthdayCard(), address(), birthdayLink(), birthdayOffer(), birthdayText(), birthdayValues(), DECLINE_MESSAGES, DeclineMessage (+9 more)

### Community 8 - "Config Next e cookie"
Cohesion: 0.11
Nodes (24): metadata, Page(), metadata, Page(), metadata, Page(), metadata, Page() (+16 more)

### Community 9 - "Azioni admin e validazione"
Cohesion: 0.09
Nodes (38): zod, applyTranslationsAction(), CancelEveningResult, cookieOpts, declineSchema, deleteCategoryAction(), deleteDishAction(), deviceSchema (+30 more)

### Community 10 - "Azioni di prenotazione"
Cohesion: 0.12
Nodes (24): AvailService, birthdayBookingSchema, BookingInput, BookingResult, bookingSchema, changeMyBooking(), changeSchema, fullMessage() (+16 more)

### Community 11 - "Script YCloud"
Cohesion: 0.19
Nodes (22): bad(), check(), [command = "check", arg], commands, createTemplates(), createWebhook(), deleteTemplate(), die() (+14 more)

### Community 12 - "auguri/[code]/page.tsx"
Cohesion: 0.17
Nodes (19): BirthdayLinkPage(), metadata, metadata, ShortLinkPage(), birthdayLabel(), findInvite(), blocked(), clientIp() (+11 more)

### Community 13 - "MenuPages.tsx"
Cohesion: 0.10
Nodes (34): nextConfig, next, NotFound(), EnglishMenuPage(), metadata, MenuPage(), metadata, EnglishTableMenuPage() (+26 more)

### Community 14 - "Consenso cookie e Google tag"
Cohesion: 0.21
Nodes (20): Banner(), CookieConsent(), TEXT, arePreferencesOpen(), clearGoogleCookies(), closePreferences(), CookieChoice, GOOGLE_TAG_ID (+12 more)

### Community 15 - "Immagini app"
Cohesion: 0.17
Nodes (15): icons(), OUT, png(), splashes(), AdminRootLayout(), metadata, viewport, PwaClient() (+7 more)

### Community 16 - "Stripe webhook e pagamenti"
Cohesion: 0.16
Nodes (24): stripe, GET(), POST(), resumePayment(), BookingPage(), maxDuration, metadata, holdsSeats() (+16 more)

### Community 17 - "romeNow"
Cohesion: 0.21
Nodes (25): listBookingsSwept(), CustomersPage(), metadata, ParticipantsPage(), EventsPage(), metadata, PromotionsPage(), BookingsPage() (+17 more)

### Community 18 - "deposit.ts"
Cohesion: 0.16
Nodes (14): Caparra (site): DepositSummary e pagina cliente, Annulla la serata e rimborsa tutte le caparre, Punti aperti col commercialista (scontrino unico, caparra vs acconto), Rimborso entro il termine, trattenuta oltre, newPayment(), DepositFields(), DepositSummary(), Terms() (+6 more)

### Community 19 - "serviceLabel"
Cohesion: 0.24
Nodes (17): getAvailability(), getEventAvailability(), noteOf(), slotName(), DayService, dayServices(), dayStatusLine(), ServiceName (+9 more)

### Community 20 - "Bandiere telefono"
Cohesion: 0.19
Nodes (13): Flag(), FLAGS, PhoneInput(), byDial, byIso, COUNTRIES, CountryIso, DEFAULT_COUNTRY (+5 more)

### Community 21 - "birthday.ts"
Cohesion: 0.17
Nodes (15): allowedDates(), BIRTHDAY_CONSENT, BIRTHDAY_KEEP_MONTHS, birthdayTerms(), DAYS_IN, enDay(), isLeap(), itArt() (+7 more)

### Community 22 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "Milestone: fasi e decisioni"
Cohesion: 0.11
Nodes (18): Chiarezza in prenotazione, Come lo vede il cliente, Da fare fuori dal codice (cliente), Decisioni, Fase 1: eventi multipli in Gestione (senza pagamenti), Fase 2: vetrina e prenotazione per evento, Fase 3: pagamento con Stripe (modalità test), Fase 4: disdetta e rimborso (+10 more)

### Community 24 - "Icons.tsx"
Cohesion: 0.22
Nodes (18): logoutAction(), AdminNav(), Count(), ITEMS, base(), IconBug(), IconFacebook(), IconHome() (+10 more)

### Community 25 - "types.ts"
Cohesion: 0.11
Nodes (18): BirthdaySettings, BookingChange, BookingConsent, BookingSettings, BookingStatus, Closure, DayHours, EventChangeDefault (+10 more)

### Community 26 - "Login admin"
Cohesion: 0.16
Nodes (23): @supabase/ssr, loginAction(), LoginPage(), metadata, LoginForm(), Wordmark(), Admin, getAdmin (+15 more)

### Community 27 - "Regole di progetto"
Cohesion: 0.11
Nodes (10): AGENTS.md, Catena modello dati types, schemas, seed, form admin, Regole graphify (query, update), Graphify Update Workflow, Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px), To Complete With Client (hours, prices, allergens, privacy, photo rights), Content Sources Table (Facebook, TheFork, Tripadvisor), Graphify Code Map (graphify-out/) (+2 more)

### Community 28 - "Icona app Gestione"
Cohesion: 0.16
Nodes (16): Prometeo Gestione App Icon (1024px), GESTIONE Serif Wordmark, Gold on Black Brand Palette, Hand and Flame Logo Mark, Prometeo Fine Dining Brand, Prometeo Gestione Staff Web App, GESTIONE Wordmark, Gold on Near-Black Palette (+8 more)

### Community 29 - "Design system: componenti"
Cohesion: 0.15
Nodes (13): Design System Prometeo Fine Dining (MASTER), Componenti compleanno (sito e pagina /auguri), Componente Button (btn-gold, btn-line), Caparra (staff app): DepositLine, PaidCancel, EventCancel, Color Tokens (ink, ink-2, ink-3, cream, gold, gold-deep, paper, ember), UI traduzioni menu e LangSwitch, Motion: fade + slide-up, reduced motion, Staff app Prometeo Gestione (shell, tab, request card) (+5 more)

### Community 30 - "Modelli Meta WhatsApp"
Cohesion: 0.13
Nodes (13): 1. Richiesta ricevuta, 2. Prenotazione confermata, 3. Richiesta non accettata, 4. Prenotazione annullata, 5. Auguri di compleanno, Flusso di approvazione dei modelli con Meta (YCloud), Che cosa finisce al posto delle variabili, Come farli convalidare (+5 more)

### Community 31 - "PromotionsManager.tsx"
Cohesion: 0.15
Nodes (29): blank(), Chip(), Editor(), monthCells(), MonthHeader(), monthStart(), Overview(), PERCENTS (+21 more)

### Community 32 - "Emblem"
Cohesion: 0.21
Nodes (8): SiteLayout(), MotionProvider(), CookiePreferencesButton(), Footer(), LegalLinks(), LINKS, SiteHeader(), hoursSummary()

### Community 33 - "package.json"
Cohesion: 0.12
Nodes (16): eslintConfig, name, private, version, eslint, eslint-config-next, react-dom, tailwindcss (+8 more)

### Community 34 - "Milestone: eventi e Stripe"
Cohesion: 0.17
Nodes (5): Multiple events (hero, carosello, barra, giorno solo menu), Flag Solo menu evento, Pagamento con Stripe Checkout (carta, Apple Pay, Google Pay), bookings_event_idx, bookings_payment_session_idx

### Community 35 - "README: architettura"
Cohesion: 0.19
Nodes (12): Cookie banner (Rifiuta e Accetta uguali), Data Repository (supabase.ts prod | local.ts demo), Google Ads / GTM con consenso cookie, Cron keepalive Supabase, Local Demo Mode (data/local-db.json), Motion Reveal Animations (respects reduced motion), Prometeo Fine Dining Website, Caparra degli eventi con Stripe (+4 more)

### Community 36 - "errori/page.tsx"
Cohesion: 0.17
Nodes (16): ActionResult, clearErrorLogsAction(), removeBirthdayAction(), testErrorLogAction(), Entry(), ErrorLogPage(), metadata, SOURCE (+8 more)

### Community 37 - "pwa.tsx"
Cohesion: 0.24
Nodes (16): registerDeviceAction(), detectPlatform(), deviceLabel(), emit(), envSnapshot(), InstallEvent, isStandalone(), keyToBytes() (+8 more)

### Community 38 - "Notifiche push"
Cohesion: 0.11
Nodes (25): server-only, testPushAction(), metadata, metadata, NotificationsPage(), onRequestError(), describe(), BookingEvent (+17 more)

### Community 39 - "Dipendenze runtime"
Cohesion: 0.17
Nodes (12): dependencies, motion, next, qrcode, react, react-dom, server-only, stripe (+4 more)

### Community 40 - "Log errori dal browser"
Cohesion: 0.38
Nodes (5): hits, POST(), tooMany(), cut(), saveError()

### Community 41 - "MenuEditor.tsx"
Cohesion: 0.18
Nodes (26): react, CatDraft, CategoryModal(), DishDraft, DishModal(), EnglishFields(), MenuEditor(), move() (+18 more)

### Community 42 - "Fasi di sviluppo (sul branch `test`)"
Cohesion: 0.10
Nodes (20): 1. Condizioni di prenotazione con caparra (IT), 2. Booking terms with confirmation deposit (EN), 3. Informativa privacy, nuova sezione (IT / EN), 4. Popup di conferma del numero (D4), 5. Proposta di nuova data, pagina del cliente (Fase B), 6. Testo sotto il pulsante di Stripe (D6, una lingua), Ancora da decidere o da fare, Decisioni prese (19/12/2026) (+12 more)

### Community 43 - "templates.ts"
Cohesion: 0.15
Nodes (16): birthdayTooLong(), ALL_TEMPLATES, buttonUrl(), cleanParam(), createRequest(), EN_SAMPLE, fill(), filledBody() (+8 more)

### Community 44 - "Dipendenze di sviluppo"
Cohesion: 0.18
Nodes (11): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/qrcode, @types/react (+3 more)

### Community 45 - "Script npm"
Cohesion: 0.17
Nodes (12): scripts, assets:app, assets:favicon, assets:map, build, copy:test, dev, lint (+4 more)

### Community 46 - "Seed Supabase"
Cohesion: 0.24
Nodes (8): @supabase/supabase-js, db, force, steps, lunchDinner, seedCategories, seedDishes, seedSettings

### Community 47 - "event.ts"
Cohesion: 0.21
Nodes (14): Event poster (banner, popup, zoom), Modello eventi multipli (settings.events, servizio, serate), Eventi (locandina, menu, prenotazione), blankEvent(), eventSlug(), eventState(), EventStateName, isEventLive() (+6 more)

### Community 48 - "consents.ts"
Cohesion: 0.19
Nodes (16): bookingTerms, CONSENT_TEXT, ifNoChoice(), seller(), sinceLong(), TERMS_PATH, TERMS_SINCE, TERMS_VERSION (+8 more)

### Community 49 - "Flusso di prenotazione (docs)"
Cohesion: 0.25
Nodes (8): Phone field (PhoneInput) e popup errore numero, Booking Anti-Spam (honeypot + 4/day per phone), 4-Step Booking Flow (people, day, time, name/phone), create_booking SQL Function (atomic slot lock), Pagina privata del cliente /p/<codice> e /prenotazione/<token>, Verifica del numero su WhatsApp (20 s), src/lib/time.ts (hours, shifts, availability, Europe/Rome), Messaggi WhatsApp automatici (YCloud)

### Community 50 - "EventPage.tsx"
Cohesion: 0.32
Nodes (10): EnglishEventPage(), generateMetadata(), EventoPage(), generateMetadata(), DepositNote(), eventMetadata(), EventPage(), findEvent() (+2 more)

### Community 51 - "copy-to-test.ts"
Cohesion: 0.32
Nodes (7): from, opts, read(), real, test, to, wipe()

### Community 52 - "Modello auguri_compleanno_bi_v3 (marketing)"
Cohesion: 0.40
Nodes (5): Componente Promotion (-20%, ok-deep), Link personale /auguri/<codice>, Risposta STOP e webhook per disiscrizione, Modello auguri_compleanno_bi_v3 (marketing), Promozioni e compleanni

### Community 55 - "Migrazione WhatsApp"
Cohesion: 0.60
Nodes (3): public.whatsapp_messages, whatsapp_messages_booking_idx, whatsapp_messages_provider_idx

### Community 57 - "(panel)/menu/page.tsx"
Cohesion: 0.47
Nodes (4): qrcode, AdminMenuPage(), metadata, QrCard()

### Community 59 - "schema.sql"
Cohesion: 0.24
Nodes (5): booking_consents_no_change, booking_consents_no_truncate, public.terms_snapshots, terms_snapshots_no_change, terms_snapshots_no_truncate

### Community 60 - "vercel.json"
Cohesion: 0.50
Nodes (3): crons, regions, $schema

### Community 61 - "Direzione di design"
Cohesion: 0.67
Nodes (3): Design Direction (black, gold, Cinzel, Hanken Grotesk), Design System MASTER.md (prometeo-fine-dining), UI UX Pro Max Skill

### Community 62 - "event-booking.ts"
Cohesion: 0.30
Nodes (10): checkSlot(), checkEventBooking(), onlyEventMessage(), onlyEventsAt(), onlyEventsOn(), eventForSlot(), eventServices(), EventSlot (+2 more)

### Community 77 - "event-change.ts"
Cohesion: 0.22
Nodes (24): answer(), cancelEventEveningAction(), cancelPaidBookingAction(), createBookingAction(), moveEventEveningAction(), cancelMyBooking(), chooseMovedEvening(), logError() (+16 more)

### Community 78 - "make-map.ts"
Cohesion: 0.17
Nodes (7): png(), sizes, tiles, tx0, tx1, ty0, ty1

### Community 79 - "NotificationsPanel.tsx"
Cohesion: 0.25
Nodes (13): removeDeviceAction(), updateDevicePrefsAction(), Device, GROUPS, InstallSteps(), NotificationsPanel(), PushControls(), since (+5 more)

### Community 85 - "(panel)/layout.tsx"
Cohesion: 0.32
Nodes (10): PanelLayout(), InstallBanner(), noop(), readDismissed(), AppBadge(), ToastProvider(), IconDownload(), IconShare() (+2 more)

### Community 86 - "Admin Area (Prenotazioni, Menu, Locale e orari)"
Cohesion: 0.50
Nodes (5): Admin Area (Prenotazioni, Menu, Locale e orari), Environment Variables (Supabase, Site URL, Resend), QR Table Menu (/qr), Resend Booking Email Notification, Vercel Deployment

### Community 88 - "(site)/page.tsx"
Cohesion: 0.16
Nodes (20): HomePage(), JsonLd(), PERCORSO, Photo(), splitQuote(), Hero(), Props, Course (+12 more)

### Community 89 - "ManageBooking.tsx"
Cohesion: 0.19
Nodes (22): Availability, EventNote, EditBooking(), GuestBooking, guests(), ManageBooking(), STATUS, daysBetween() (+14 more)

### Community 90 - "2026-12-20_condizioni-spostamenti.sql"
Cohesion: 0.36
Nodes (7): booking_consents_booking_idx, booking_consents_no_change, booking_consents_no_truncate, public.booking_consents, public.terms_snapshots, terms_snapshots_no_change, terms_snapshots_no_truncate

### Community 91 - "telHref"
Cohesion: 0.36
Nodes (9): MyBookings(), onStorage(), forgetBooking(), read(), rememberBooking(), RememberedBooking, rememberedBookings(), storedBookings() (+1 more)

### Community 106 - "site.ts"
Cohesion: 0.20
Nodes (7): cinzel, cormorant, hanken, metadata, viewport, IS_PREVIEW, SITE_URL

### Community 107 - "Calendar.tsx"
Cohesion: 0.39
Nodes (7): Calendar(), monthStart(), shiftMonth(), WD, WD_FULL, PromoBadge(), formatMonthYear()

### Community 108 - "clienti/page.tsx"
Cohesion: 0.16
Nodes (19): created, daysBetween(), metadata, plural(), UpcomingBirthdays(), when(), GuestBookingPage(), metadata (+11 more)

## Knowledge Gaps
- **42 isolated node(s):** `@tailwindcss/postcss`, `@types/node`, `@types/qrcode`, `@types/react`, `@types/react-dom` (+37 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 420 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `MenuPages.tsx` to `EventManager.tsx`, `time.ts`, `BookingWizard.tsx`, `Eventi: vetrina e poster`, `Gestione menu`, `Config Next e cookie`, `Azioni admin e validazione`, `Azioni di prenotazione`, `auguri/[code]/page.tsx`, `Consenso cookie e Google tag`, `Immagini app`, `Stripe webhook e pagamenti`, `romeNow`, `Icons.tsx`, `Login admin`, `PromotionsManager.tsx`, `Emblem`, `package.json`, `errori/page.tsx`, `pwa.tsx`, `Notifiche push`, `MenuEditor.tsx`, `consents.ts`, `EventPage.tsx`, `NotificationsPanel.tsx`, `(panel)/layout.tsx`, `(site)/page.tsx`, `ManageBooking.tsx`, `site.ts`, `clienti/page.tsx`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `BookingWizard()` (e.g. with `noSubscribe()` and `IconCalendar()`) actually correct?**
  _`BookingWizard()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@tailwindcss/postcss`, `@types/node`, `@types/qrcode` to the rest of the system?**
  _42 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `time.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05601965601965602 - nodes in this community are weakly interconnected._
- **Why does `react` connect `MenuEditor.tsx` to `EventManager.tsx`, `time.ts`, `BookingWizard.tsx`, `Eventi: vetrina e poster`, `Gestione menu`, `Config Next e cookie`, `MenuPages.tsx`, `Consenso cookie e Google tag`, `Bandiere telefono`, `Icons.tsx`, `Login admin`, `PromotionsManager.tsx`, `Emblem`, `package.json`, `errori/page.tsx`, `pwa.tsx`, `NotificationsPanel.tsx`, `(panel)/layout.tsx`, `(site)/page.tsx`, `ManageBooking.tsx`, `telHref`, `Calendar.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `BookingWizard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1241565452091768 - nodes in this community are weakly interconnected._
- **Why does `test()` connect `Script YCloud` to `Fasi di sviluppo (sul branch `test`)`, `templates.ts`, `index.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._