# Graph Report - PrometeoBook  (2026-12-19)

## Corpus Check
- 174 files · ~121,230 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 1352 nodes · 4536 edges · 85 communities (57 shown, 28 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 104 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a7f16a36`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EventManager.tsx
- Gestione: prenotazioni e caparra
- Caparra confirmatoria (docs)
- Eventi: vetrina e poster
- Gestione menu
- Locale, orari e webhook WhatsApp
- types.ts
- Messaggi WhatsApp (testi)
- Config Next e cookie
- Azioni admin e validazione
- Azioni di prenotazione
- Script YCloud
- Link brevi e compleanno
- TableMenu
- Consenso cookie e Google tag
- Immagini app
- Stripe webhook e pagamenti
- Cron e pulizia pagamenti
- AdminNav.tsx
- Home hero e 404
- Bandiere telefono
- Scheda piatto e lingua
- TypeScript config
- Milestone: fasi e decisioni
- Dispositivi push
- Home page
- Login admin
- Regole di progetto
- Icona app Gestione
- Design system: componenti
- Modelli Meta WhatsApp
- PromotionsManager.tsx
- Azioni di eliminazione
- package.json
- Milestone: eventi e Stripe
- README: architettura
- Favicon
- Layout pannello e installazione
- Notifiche push
- Dipendenze runtime
- Log errori dal browser
- MenuEditor.tsx
- Preferenze notifiche
- templates.ts
- Dipendenze di sviluppo
- Script npm
- Seed Supabase
- sendDueBirthdays
- Layout e font
- Flusso di prenotazione (docs)
- Admin Area (Prenotazioni, Menu, Locale e orari)
- copy-to-test.ts
- MESSAGGI_META.md
- Migrazione app gestione
- Errori client
- Migrazione WhatsApp
- Migrazione promozioni
- (panel)/menu/page.tsx
- Migrazione prenotazioni evento
- vercel.json
- Direzione di design
- 2026-12-19_caparra-eventi.sql
- Migrazione log errori
- PostCSS
- Apple touch icon
- Icona app
- Components (Button, Navbar, Mobile bar, 
- Motion Rules (fade+slide-up, stagger, re

## God Nodes (most connected - your core abstractions)
1. `next` - 72 edges
2. `formatDateLong()` - 63 edges
3. `BookingWizard()` - 58 edges
4. `logError()` - 51 edges
5. `romeNow()` - 48 edges
6. `react` - 42 edges
7. `base()` - 39 edges
8. `capitalize()` - 37 edges
9. `addDays()` - 34 edges
10. `Settings` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Modello: più eventi` --references--> `serviceLabel()`  [INFERRED]
  MILESTONE_EVENTI_ACCONTO.md → src/lib/time.ts
- `Fase 3: pagamento con Stripe (modalità test)` --references--> `Booking`  [INFERRED]
  MILESTONE_EVENTI_ACCONTO.md → src/lib/types.ts
- `Caparra (site): DepositSummary e pagina cliente` --semantically_similar_to--> `Caparra confirmatoria (art. 1385 c.c.)`  [INFERRED] [semantically similar]
  design-system/prometeo-fine-dining/MASTER.md → MILESTONE_EVENTI_ACCONTO.md
- `Componente Promotion (-20%, ok-deep)` --shares_data_with--> `Promozioni e compleanni`  [INFERRED]
  design-system/prometeo-fine-dining/MASTER.md → README.md
- `createTemplates()` --calls--> `createRequest()`  [EXTRACTED]
  scripts/whatsapp.ts → src/lib/whatsapp/templates.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Documenti allineati a ogni modifica: README, design system, grafo, modello dati** — claude_propagation_rule, readme, design_system_prometeo_fine_dining_master, claude_graphify_rules, claude_data_model_chain [EXTRACTED 1.00]
- **App icon composition: logo mark + wordmark + palette** — design_app_icon_icon_1024_hand_flame_logo, design_app_icon_icon_1024_gestione_wordmark, design_app_icon_icon_1024_gold_on_black_palette [EXTRACTED 1.00]
- **Gestione brand lockup composition** — design_app_icon_lockup_1024_hand_flame_mark, design_app_icon_lockup_1024_gestione_wordmark, design_app_icon_lockup_1024_gold_brand_color [EXTRACTED 1.00]
- **Set dei modelli WhatsApp bilingue da approvare con Meta** — messaggi_meta_tpl_richiesta_ricevuta, messaggi_meta_tpl_confermata, messaggi_meta_tpl_non_accettata, messaggi_meta_tpl_annullata, messaggi_meta_tpl_auguri_compleanno, messaggi_meta_approval_workflow [EXTRACTED 1.00]
- **Flusso caparra evento: wizard, Stripe Checkout, webhook, pagina cliente** — milestone_stripe_checkout, milestone_stripe_webhook_truth, milestone_booking_confirmed_only_when_paid, milestone_refund_policy, readme_stripe_deposit, src_lib_payments, src_lib_deposit [INFERRED 0.85]

## Communities (85 total, 28 thin omitted)

### Community 0 - "EventManager.tsx"
Cohesion: 0.14
Nodes (31): DepositFields(), EveningStats, Editor(), EventBookings(), EventItem(), EventManager(), newId(), SERVICES (+23 more)

### Community 1 - "Gestione: prenotazioni e caparra"
Cohesion: 0.05
Nodes (112): Caparra (staff app): DepositLine, PaidCancel, EventCancel, acceptBookingAction(), answer(), AnswerResult, cancelBookingAction(), declineBookingAction(), BookingsPage(), metadata (+104 more)

### Community 2 - "Caparra confirmatoria (docs)"
Cohesion: 0.05
Nodes (104): Caparra (site): DepositSummary e pagina cliente, BirthdayLinkPage(), metadata, Availability, getAvailability(), newPayment(), BookingPage(), maxDuration (+96 more)

### Community 3 - "Eventi: vetrina e poster"
Cohesion: 0.10
Nodes (60): Event poster (banner, popup, zoom), Modello eventi multipli (settings.events, servizio, serate), Eventi (locandina, menu, prenotazione), motion, react, EnglishEventPage(), generateMetadata(), EventoPage() (+52 more)

### Community 4 - "Gestione menu"
Cohesion: 0.10
Nodes (33): ExportModal(), FIELD_LABEL, ImportModal(), MenuTranslations(), Option(), ReviewFilter, ReviewItem(), ReviewModal() (+25 more)

### Community 5 - "Locale, orari e webhook WhatsApp"
Cohesion: 0.13
Nodes (24): POST(), WhatsappMessage, advances(), alertStaff(), explain(), handleWebhookEvent(), isStop(), isWebhookConfigured() (+16 more)

### Community 6 - "types.ts"
Cohesion: 0.06
Nodes (58): removeBirthdayAction(), created, CustomersPage(), daysBetween(), Detail(), metadata, NotFound(), plural() (+50 more)

### Community 7 - "Messaggi WhatsApp (testi)"
Cohesion: 0.14
Nodes (20): BirthdayCard(), address(), birthdayLink(), birthdayOffer(), birthdayText(), birthdayTooLong(), birthdayValues(), DECLINE_MESSAGES (+12 more)

### Community 8 - "Config Next e cookie"
Cohesion: 0.15
Nodes (18): nextConfig, next, metadata, Page(), metadata, Page(), metadata, Page() (+10 more)

### Community 9 - "Azioni admin e validazione"
Cohesion: 0.09
Nodes (28): zod, ActionResult, CancelEveningResult, clearErrorLogsAction(), cookieOpts, declineSchema, deviceSchema, KIND_OF (+20 more)

### Community 10 - "Azioni di prenotazione"
Cohesion: 0.11
Nodes (23): AvailService, birthdayBookingSchema, BookingInput, BookingResult, bookingSchema, changeMyBooking(), changeSchema, EventNote (+15 more)

### Community 11 - "Script YCloud"
Cohesion: 0.19
Nodes (22): bad(), check(), [command = "check", arg], commands, createTemplates(), createWebhook(), deleteTemplate(), die() (+14 more)

### Community 12 - "Link brevi e compleanno"
Cohesion: 0.16
Nodes (18): server-only, metadata, ShortLinkPage(), BirthdayInvite, findInvite(), blocked(), clientIp(), countHold() (+10 more)

### Community 13 - "TableMenu"
Cohesion: 0.38
Nodes (5): EnglishTableMenuPage(), metadata, metadata, TableMenuPage(), TableMenu()

### Community 14 - "Consenso cookie e Google tag"
Cohesion: 0.20
Nodes (21): Banner(), CookieConsent(), TEXT, arePreferencesOpen(), clearGoogleCookies(), closePreferences(), CookieChoice, GOOGLE_TAG_ID (+13 more)

### Community 15 - "Immagini app"
Cohesion: 0.17
Nodes (15): icons(), OUT, png(), splashes(), AdminRootLayout(), metadata, viewport, PwaClient() (+7 more)

### Community 16 - "Stripe webhook e pagamenti"
Cohesion: 0.25
Nodes (20): stripe, POST(), cancelEventEveningAction(), cancelPaidBookingAction(), cancelMyBooking(), resumePayment(), logError(), announce() (+12 more)

### Community 17 - "Cron e pulizia pagamenti"
Cohesion: 0.24
Nodes (13): GET(), listBookingsSwept(), EventsPage(), metadata, metadata, PromotionsPage(), sitemap(), isAbandoned() (+5 more)

### Community 18 - "AdminNav.tsx"
Cohesion: 0.39
Nodes (7): logoutAction(), AdminNav(), Count(), ITEMS, IconBug(), IconHome(), IconLogout()

### Community 19 - "Home hero e 404"
Cohesion: 0.21
Nodes (10): NotFound(), Hero(), Props, IconStar(), Emblem(), Wordmark(), CookiePreferencesButton(), Footer() (+2 more)

### Community 20 - "Bandiere telefono"
Cohesion: 0.16
Nodes (16): createBookingAction(), PhoneBookingModal(), Modal(), Flag(), FLAGS, PhoneInput(), byDial, byIso (+8 more)

### Community 21 - "Scheda piatto e lingua"
Cohesion: 0.13
Nodes (25): EnglishMenuPage(), metadata, MenuPage(), metadata, DishSheet(), LABEL, LangSwitch(), remember() (+17 more)

### Community 22 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "Milestone: fasi e decisioni"
Cohesion: 0.11
Nodes (18): Chiarezza in prenotazione, Come lo vede il cliente, Da fare fuori dal codice (cliente), Decisioni, Fase 1: eventi multipli in Gestione (senza pagamenti), Fase 2: vetrina e prenotazione per evento, Fase 3: pagamento con Stripe (modalità test), Fase 4: disdetta e rimborso (+10 more)

### Community 24 - "Dispositivi push"
Cohesion: 0.24
Nodes (16): registerDeviceAction(), detectPlatform(), deviceLabel(), emit(), envSnapshot(), InstallEvent, isStandalone(), keyToBytes() (+8 more)

### Community 25 - "Home page"
Cohesion: 0.20
Nodes (15): HomePage(), JsonLd(), PERCORSO, Photo(), splitQuote(), Course, Percorso(), Ornament() (+7 more)

### Community 26 - "Login admin"
Cohesion: 0.17
Nodes (21): @supabase/ssr, loginAction(), LoginPage(), metadata, LoginForm(), Admin, getAdmin, localPassword() (+13 more)

### Community 27 - "Regole di progetto"
Cohesion: 0.11
Nodes (10): AGENTS.md, Catena modello dati types, schemas, seed, form admin, Regole graphify (query, update), Graphify Update Workflow, Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px), To Complete With Client (hours, prices, allergens, privacy, photo rights), Content Sources Table (Facebook, TheFork, Tripadvisor), Graphify Code Map (graphify-out/) (+2 more)

### Community 28 - "Icona app Gestione"
Cohesion: 0.16
Nodes (16): Prometeo Gestione App Icon (1024px), GESTIONE Serif Wordmark, Gold on Black Brand Palette, Hand and Flame Logo Mark, Prometeo Fine Dining Brand, Prometeo Gestione Staff Web App, GESTIONE Wordmark, Gold on Near-Black Palette (+8 more)

### Community 29 - "Design system: componenti"
Cohesion: 0.16
Nodes (12): Design System Prometeo Fine Dining (MASTER), Componenti compleanno (sito e pagina /auguri), Componente Button (btn-gold, btn-line), Color Tokens (ink, ink-2, ink-3, cream, gold, gold-deep, paper, ember), UI traduzioni menu e LangSwitch, Motion: fade + slide-up, reduced motion, Staff app Prometeo Gestione (shell, tab, request card), Typography (Cinzel, Cormorant Garamond, Hanken Grotesk) (+4 more)

### Community 30 - "Modelli Meta WhatsApp"
Cohesion: 0.25
Nodes (8): 1. Richiesta ricevuta, 2. Prenotazione confermata, 3. Richiesta non accettata, 4. Prenotazione annullata, 5. Auguri di compleanno, Che cosa finisce al posto delle variabili, Come farli convalidare, Messaggi WhatsApp da far approvare a Meta

### Community 31 - "PromotionsManager.tsx"
Cohesion: 0.14
Nodes (29): blank(), Chip(), Editor(), monthCells(), MonthHeader(), monthStart(), Overview(), PERCENTS (+21 more)

### Community 32 - "Azioni di eliminazione"
Cohesion: 0.31
Nodes (17): applyTranslationsAction(), deleteBookingAction(), deleteCategoryAction(), deleteDishAction(), guarded(), publish(), reorderCategoriesAction(), reorderDishesAction() (+9 more)

### Community 33 - "package.json"
Cohesion: 0.12
Nodes (16): eslintConfig, name, private, version, eslint, eslint-config-next, react-dom, tailwindcss (+8 more)

### Community 34 - "Milestone: eventi e Stripe"
Cohesion: 0.17
Nodes (6): Multiple events (hero, carosello, barra, giorno solo menu), Annulla la serata e rimborsa tutte le caparre, Punti aperti col commercialista (scontrino unico, caparra vs acconto), Rimborso entro il termine, trattenuta oltre, Flag Solo menu evento, Pagamento con Stripe Checkout (carta, Apple Pay, Google Pay)

### Community 35 - "README: architettura"
Cohesion: 0.22
Nodes (9): Cookie banner (Rifiuta e Accetta uguali), Google Ads / GTM con consenso cookie, Cron keepalive Supabase, Motion Reveal Animations (respects reduced motion), Prometeo Fine Dining Website, Caparra degli eventi con Stripe, Stack: Next.js 16, React 19, Tailwind v4, Motion, Supabase, Vercel, Da completare con il cliente (+1 more)

### Community 36 - "Favicon"
Cohesion: 0.17
Nodes (7): png(), sizes, tiles, tx0, tx1, ty0, ty1

### Community 37 - "Layout pannello e installazione"
Cohesion: 0.35
Nodes (9): PanelLayout(), InstallBanner(), noop(), readDismissed(), AppBadge(), ToastProvider(), IconShare(), canSeeErrors() (+1 more)

### Community 38 - "Notifiche push"
Cohesion: 0.16
Nodes (19): metadata, NotificationsPage(), BookingEvent, clip(), currentDevice(), depositNote(), describe(), guests() (+11 more)

### Community 39 - "Dipendenze runtime"
Cohesion: 0.17
Nodes (12): dependencies, motion, next, qrcode, react, react-dom, server-only, stripe (+4 more)

### Community 40 - "Log errori dal browser"
Cohesion: 0.27
Nodes (7): hits, POST(), tooMany(), onRequestError(), cut(), describe(), saveError()

### Community 41 - "MenuEditor.tsx"
Cohesion: 0.24
Nodes (15): uploadImageAction(), ImagePicker(), POSTER_SIDE, shrink(), CatDraft, CategoryModal(), DishDraft, DishModal() (+7 more)

### Community 42 - "Preferenze notifiche"
Cohesion: 0.26
Nodes (13): removeDeviceAction(), testPushAction(), updateDevicePrefsAction(), Device, GROUPS, InstallSteps(), NotificationsPanel(), PushControls() (+5 more)

### Community 43 - "templates.ts"
Cohesion: 0.15
Nodes (13): WhatsappKind, ALL_TEMPLATES, BODY_MAX, buttonUrl(), cleanParam(), createRequest(), EN_SAMPLE, IT_SAMPLE (+5 more)

### Community 44 - "Dipendenze di sviluppo"
Cohesion: 0.18
Nodes (11): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/qrcode, @types/react (+3 more)

### Community 45 - "Script npm"
Cohesion: 0.17
Nodes (12): scripts, assets:app, assets:favicon, assets:map, build, copy:test, dev, lint (+4 more)

### Community 46 - "Seed Supabase"
Cohesion: 0.24
Nodes (8): @supabase/supabase-js, db, force, steps, lunchDinner, seedCategories, seedDishes, seedSettings

### Community 47 - "sendDueBirthdays"
Cohesion: 0.36
Nodes (7): GET(), metadata, SettingsPage(), isWhatsappConfigured(), sendDueBirthdays(), whatsappFrom(), toE164()

### Community 48 - "Layout e font"
Cohesion: 0.20
Nodes (7): cinzel, cormorant, hanken, metadata, viewport, IS_PREVIEW, SITE_URL

### Community 49 - "Flusso di prenotazione (docs)"
Cohesion: 0.25
Nodes (8): Phone field (PhoneInput) e popup errore numero, Booking Anti-Spam (honeypot + 4/day per phone), 4-Step Booking Flow (people, day, time, name/phone), create_booking SQL Function (atomic slot lock), Pagina privata del cliente /p/<codice> e /prenotazione/<token>, Verifica del numero su WhatsApp (20 s), src/lib/time.ts (hours, shifts, availability, Europe/Rome), Messaggi WhatsApp automatici (YCloud)

### Community 50 - "Admin Area (Prenotazioni, Menu, Locale e orari)"
Cohesion: 0.32
Nodes (8): Admin Area (Prenotazioni, Menu, Locale e orari), Data Repository (supabase.ts prod | local.ts demo), Environment Variables (Supabase, Site URL, Resend), Local Demo Mode (data/local-db.json), QR Table Menu (/qr), Resend Booking Email Notification, Collegare Supabase (schema.sql, migrazioni, admin), Vercel Deployment

### Community 51 - "copy-to-test.ts"
Cohesion: 0.32
Nodes (7): from, opts, read(), real, test, to, wipe()

### Community 52 - "MESSAGGI_META.md"
Cohesion: 0.17
Nodes (10): Componente Promotion (-20%, ok-deep), Flusso di approvazione dei modelli con Meta (YCloud), Link personale /auguri/<codice>, Risposta STOP e webhook per disiscrizione, Modello prenotazione_annullata_bi_v2, Modello auguri_compleanno_bi_v3 (marketing), Modello prenotazione_confermata_bi_v2, Modello prenotazione_non_accettata_bi_v2 (+2 more)

### Community 55 - "Migrazione WhatsApp"
Cohesion: 0.60
Nodes (3): public.whatsapp_messages, whatsapp_messages_booking_idx, whatsapp_messages_provider_idx

### Community 57 - "(panel)/menu/page.tsx"
Cohesion: 0.47
Nodes (4): qrcode, AdminMenuPage(), metadata, QrCard()

### Community 60 - "vercel.json"
Cohesion: 0.50
Nodes (3): crons, regions, $schema

### Community 61 - "Direzione di design"
Cohesion: 0.67
Nodes (3): Design Direction (black, gold, Cinzel, Hanken Grotesk), Design System MASTER.md (prometeo-fine-dining), UI UX Pro Max Skill

## Knowledge Gaps
- **43 isolated node(s):** `react-dom`, `@tailwindcss/postcss`, `@types/node`, `@types/qrcode`, `@types/react` (+38 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 375 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Config Next e cookie` to `EventManager.tsx`, `Gestione: prenotazioni e caparra`, `Caparra confirmatoria (docs)`, `Eventi: vetrina e poster`, `Gestione menu`, `types.ts`, `Azioni admin e validazione`, `Azioni di prenotazione`, `Link brevi e compleanno`, `TableMenu`, `Consenso cookie e Google tag`, `Immagini app`, `Cron e pulizia pagamenti`, `AdminNav.tsx`, `Home hero e 404`, `Scheda piatto e lingua`, `Dispositivi push`, `Home page`, `Login admin`, `PromotionsManager.tsx`, `package.json`, `Layout pannello e installazione`, `Notifiche push`, `Log errori dal browser`, `MenuEditor.tsx`, `Preferenze notifiche`, `Layout e font`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `BookingWizard()` (e.g. with `IconCalendar()` and `IconClock()`) actually correct?**
  _`BookingWizard()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `react-dom`, `@tailwindcss/postcss`, `@types/node` to the rest of the system?**
  _43 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EventManager.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13781512605042018 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Eventi: vetrina e poster` to `EventManager.tsx`, `package.json`, `Gestione: prenotazioni e caparra`, `Caparra confirmatoria (docs)`, `Gestione menu`, `Layout pannello e installazione`, `types.ts`, `Config Next e cookie`, `MenuEditor.tsx`, `Azioni admin e validazione`, `Preferenze notifiche`, `Consenso cookie e Google tag`, `Bandiere telefono`, `Scheda piatto e lingua`, `Dispositivi push`, `Home page`, `Login admin`, `PromotionsManager.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Gestione: prenotazioni e caparra` be split into smaller, more focused modules?**
  _Cohesion score 0.05077492482072635 - nodes in this community are weakly interconnected._
- **Why does `Catena modello dati types, schemas, seed, form admin` connect `Regole di progetto` to `Azioni admin e validazione`, `Admin Area (Prenotazioni, Menu, Locale e orari)`, `Seed Supabase`, `types.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._