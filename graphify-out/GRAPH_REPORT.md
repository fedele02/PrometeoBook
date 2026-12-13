# Graph Report - PrometeoBook  (2026-12-13)

## Corpus Check
- 163 files · ~106,470 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 1226 nodes · 4046 edges · 64 communities (43 shown, 21 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9c7440e0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.ts
- auth.ts
- Icons.tsx
- event.ts
- types.ts
- README - Prometeo Fine Dining sito web
- events.ts
- package.json
- BookingWizard.tsx
- gestore-prometeo-2026/actions.ts
- compilerOptions
- Prometeo Gestione Staff Web App
- 2026-10-13_app-gestione.sql
- public.whatsapp_messages
- postcss.config.mjs
- vercel.json
- Messaggi WhatsApp da far approvare a Meta
- ManageBooking.tsx
- MenuTranslations.tsx
- site.ts
- instrumentation-client.ts
- 2026-10-15_error-logs.sql
- PromotionsManager.tsx
- dependencies
- devDependencies
- scripts
- 2026-10-25_promozioni-compleanni.sql
- Card
- PhoneInput.tsx
- MenuPages.tsx
- BookingsBoard.tsx
- make-map.ts
- clienti/page.tsx
- CookieNotice.tsx
- MyBookings.tsx
- auguri/[code]/page.tsx
- logError
- formatDateLong
- ImagePicker.tsx
- eslint.config.mjs
- prenota/actions.ts
- CookieConsent.tsx
- Milestone: eventi multipli con menu a prezzo fisso e acconto
- MenuEditor.tsx
- next
- (site)/page.tsx
- log-error/route.ts
- (panel)/menu/page.tsx
- 2026-12-13_prenotazioni-evento.sql

## God Nodes (most connected - your core abstractions)
1. `next` - 70 edges
2. `BookingWizard()` - 52 edges
3. `formatDateLong()` - 50 edges
4. `romeNow()` - 42 edges
5. `react` - 40 edges
6. `base()` - 39 edges
7. `logError()` - 38 edges
8. `README - Prometeo Fine Dining sito web` - 37 edges
9. `capitalize()` - 32 edges
10. `addDays()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `Fase 3: pagamento con Stripe (modalità test)` --references--> `Booking`  [INFERRED]
  MILESTONE_EVENTI_ACCONTO.md → src/lib/types.ts
- `Modello: più eventi` --references--> `serviceLabel()`  [INFERRED]
  MILESTONE_EVENTI_ACCONTO.md → src/lib/time.ts
- `Design pre-delivery checklist` --semantically_similar_to--> `Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px)`  [INFERRED] [semantically similar]
  design-system/prometeo-fine-dining/MASTER.md → CLAUDE.md
- `Design pre-delivery checklist` --semantically_similar_to--> `No invented content rule`  [INFERRED] [semantically similar]
  design-system/prometeo-fine-dining/MASTER.md → CLAUDE.md
- `test()` --calls--> `sendComponents()`  [EXTRACTED]
  scripts/whatsapp.ts → src/lib/whatsapp/templates.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Brand design tokens (color, type, spacing, motion)** — design_system_prometeo_fine_dining_master_color_tokens, design_system_prometeo_fine_dining_master_typography, design_system_prometeo_fine_dining_master_spacing, design_system_prometeo_fine_dining_master_motion_rules, design_system_prometeo_fine_dining_master_components [EXTRACTED 1.00]
- **App icon composition: logo mark + wordmark + palette** — design_app_icon_icon_1024_hand_flame_logo, design_app_icon_icon_1024_gestione_wordmark, design_app_icon_icon_1024_gold_on_black_palette [EXTRACTED 1.00]
- **Gestione brand lockup composition** — design_app_icon_lockup_1024_hand_flame_mark, design_app_icon_lockup_1024_gestione_wordmark, design_app_icon_lockup_1024_gold_brand_color [EXTRACTED 1.00]
- **Prometeo Gestione staff app UI** — design_system_prometeo_fine_dining_master_staff_app_design, design_system_prometeo_fine_dining_master_request_card, design_system_prometeo_fine_dining_master_timeline_in_sala, design_system_prometeo_fine_dining_master_whatsapp_status_ui, design_system_prometeo_fine_dining_master_app_icon [EXTRACTED 1.00]
- **Booking request lifecycle (request, staff decision, WhatsApp reply, customer edit)** — readme_booking_flow, readme_booking_states, readme_accept_reject_flow, readme_whatsapp_ycloud, readme_customer_booking_page, readme_create_booking_function [INFERRED 0.85]

## Communities (64 total, 21 thin omitted)

### Community 0 - "index.ts"
Cohesion: 0.10
Nodes (34): POST(), metadata, SettingsPage(), BookingPage(), maxDuration, metadata, advances(), alertStaff() (+26 more)

### Community 1 - "auth.ts"
Cohesion: 0.11
Nodes (29): @supabase/ssr, @supabase/supabase-js, db, force, steps, loginAction(), LoginPage(), metadata (+21 more)

### Community 2 - "Icons.tsx"
Cohesion: 0.06
Nodes (73): icons(), OUT, png(), splashes(), logoutAction(), removeDeviceAction(), testPushAction(), updateDevicePrefsAction() (+65 more)

### Community 3 - "event.ts"
Cohesion: 0.09
Nodes (66): motion, react, EventsPage(), metadata, EnglishEventPage(), generateMetadata(), EventoPage(), generateMetadata() (+58 more)

### Community 4 - "types.ts"
Cohesion: 0.05
Nodes (62): bad(), check(), [command = "check", arg], commands, createTemplates(), createWebhook(), deleteTemplate(), die() (+54 more)

### Community 5 - "README - Prometeo Fine Dining sito web"
Cohesion: 0.06
Nodes (54): AGENTS.md, Data model chain (types.ts -> schemas.ts -> seed.ts -> admin forms), Graphify Update Workflow, graphify knowledge graph workflow, Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px), Design System MASTER - Prometeo Fine Dining, App icon (logo + GESTIONE, Penpot export), Color Tokens (ink, ink-2, ink-3, cream, gold, gold-deep, paper, ember) (+46 more)

### Community 6 - "events.ts"
Cohesion: 0.11
Nodes (25): server-only, answer(), createBookingAction(), metadata, NotificationsPage(), onRequestError(), announce(), BookingEvent (+17 more)

### Community 7 - "package.json"
Cohesion: 0.14
Nodes (13): name, private, version, react-dom, tailwindcss, @tailwindcss/postcss, @types/node, @types/qrcode (+5 more)

### Community 8 - "BookingWizard.tsx"
Cohesion: 0.17
Nodes (28): AppliedPromo(), BirthdayLinkProps, BirthdayOffer(), BookingWizard(), Consent(), Done(), isPhoneDevice(), PhoneDialog() (+20 more)

### Community 9 - "gestore-prometeo-2026/actions.ts"
Cohesion: 0.10
Nodes (39): zod, AnswerResult, applyTranslationsAction(), cookieOpts, declineSchema, deleteCategoryAction(), deleteDishAction(), deviceSchema (+31 more)

### Community 10 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "Prometeo Gestione Staff Web App"
Cohesion: 0.16
Nodes (16): Prometeo Gestione App Icon (1024px), GESTIONE Serif Wordmark, Gold on Black Brand Palette, Hand and Flame Logo Mark, Prometeo Fine Dining Brand, Prometeo Gestione Staff Web App, GESTIONE Wordmark, Gold on Near-Black Palette (+8 more)

### Community 14 - "public.whatsapp_messages"
Cohesion: 0.60
Nodes (3): public.whatsapp_messages, whatsapp_messages_booking_idx, whatsapp_messages_provider_idx

### Community 16 - "vercel.json"
Cohesion: 0.50
Nodes (3): crons, regions, $schema

### Community 20 - "Messaggi WhatsApp da far approvare a Meta"
Cohesion: 0.22
Nodes (8): 1. Richiesta ricevuta, 2. Prenotazione confermata, 3. Richiesta non accettata, 4. Prenotazione annullata, 5. Auguri di compleanno, Che cosa finisce al posto delle variabili, Come farli convalidare, Messaggi WhatsApp da far approvare a Meta

### Community 21 - "ManageBooking.tsx"
Cohesion: 0.25
Nodes (17): Availability, cancelMyBooking(), EditBooking(), GuestBooking, guests(), ManageBooking(), STATUS, Choice() (+9 more)

### Community 23 - "MenuTranslations.tsx"
Cohesion: 0.10
Nodes (31): ExportModal(), FIELD_LABEL, ImportModal(), Option(), ReviewFilter, ReviewItem(), Row, RowCard() (+23 more)

### Community 24 - "site.ts"
Cohesion: 0.16
Nodes (17): NotFound(), SiteLayout(), Hero(), Props, IconArrow(), Emblem(), Ornament(), Wordmark() (+9 more)

### Community 27 - "PromotionsManager.tsx"
Cohesion: 0.15
Nodes (28): Chip(), Editor(), monthCells(), MonthHeader(), monthStart(), Overview(), PERCENTS, PromoItem() (+20 more)

### Community 28 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, motion, next, qrcode, react, react-dom, server-only, @supabase/ssr (+3 more)

### Community 29 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/qrcode, @types/react (+3 more)

### Community 30 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, assets:app, assets:favicon, assets:map, build, dev, lint, seed:supabase (+3 more)

### Community 32 - "Card"
Cohesion: 0.17
Nodes (16): ActionResult, clearErrorLogsAction(), removeBirthdayAction(), testErrorLogAction(), Entry(), ErrorLogPage(), metadata, SOURCE (+8 more)

### Community 34 - "PhoneInput.tsx"
Cohesion: 0.20
Nodes (12): Flag(), FLAGS, PhoneInput(), byDial, byIso, COUNTRIES, CountryIso, DEFAULT_COUNTRY (+4 more)

### Community 40 - "MenuPages.tsx"
Cohesion: 0.11
Nodes (29): EnglishMenuPage(), metadata, MenuPage(), metadata, EnglishTableMenuPage(), metadata, metadata, TableMenuPage() (+21 more)

### Community 41 - "BookingsBoard.tsx"
Cohesion: 0.07
Nodes (74): acceptBookingAction(), cancelBookingAction(), declineBookingAction(), deleteBookingAction(), BookingsPage(), metadata, metadata, RequestsPage() (+66 more)

### Community 42 - "make-map.ts"
Cohesion: 0.17
Nodes (7): png(), sizes, tiles, tx0, tx1, ty0, ty1

### Community 43 - "clienti/page.tsx"
Cohesion: 0.11
Nodes (43): created, CustomersPage(), daysBetween(), Detail(), metadata, NotFound(), plural(), UpcomingBirthdays() (+35 more)

### Community 47 - "CookieNotice.tsx"
Cohesion: 0.15
Nodes (18): metadata, Page(), metadata, Page(), metadata, Page(), metadata, Page() (+10 more)

### Community 48 - "MyBookings.tsx"
Cohesion: 0.36
Nodes (9): MyBookings(), onStorage(), forgetBooking(), read(), rememberBooking(), RememberedBooking, rememberedBookings(), storedBookings() (+1 more)

### Community 49 - "auguri/[code]/page.tsx"
Cohesion: 0.15
Nodes (20): metadata, ShortLinkPage(), submitBirthdayBooking(), GuestBookingPage(), metadata, GuestBookingSection(), birthdayDatesFor(), BirthdayInvite (+12 more)

### Community 50 - "logError"
Cohesion: 0.33
Nodes (8): GET(), GET(), metadata, PromotionsPage(), describe(), logError(), birthdayPhone(), sendDueBirthdays()

### Community 51 - "formatDateLong"
Cohesion: 0.28
Nodes (12): Calendar(), monthStart(), shiftMonth(), WD, WD_FULL, PromoBadge(), eventWarnings(), asDate() (+4 more)

### Community 52 - "ImagePicker.tsx"
Cohesion: 0.60
Nodes (4): uploadImageAction(), ImagePicker(), POSTER_SIDE, shrink()

### Community 53 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 54 - "prenota/actions.ts"
Cohesion: 0.09
Nodes (34): AvailService, birthdayBookingSchema, BookingInput, BookingResult, bookingSchema, changeMyBooking(), changeSchema, checkSlot() (+26 more)

### Community 55 - "CookieConsent.tsx"
Cohesion: 0.21
Nodes (20): Banner(), CookieConsent(), TEXT, arePreferencesOpen(), clearGoogleCookies(), closePreferences(), CookieChoice, GOOGLE_TAG_ID (+12 more)

### Community 56 - "Milestone: eventi multipli con menu a prezzo fisso e acconto"
Cohesion: 0.11
Nodes (18): Chiarezza in prenotazione, Come lo vede il cliente, Da fare fuori dal codice (cliente), Decisioni, Fase 1: eventi multipli in Gestione (senza pagamenti), Fase 2: vetrina e prenotazione per evento, Fase 3: pagamento con Stripe (modalità test), Fase 4: disdetta e rimborso (+10 more)

### Community 58 - "MenuEditor.tsx"
Cohesion: 0.17
Nodes (29): CatDraft, CategoryModal(), DishDraft, DishModal(), EnglishFields(), MenuEditor(), move(), TrBadge() (+21 more)

### Community 60 - "next"
Cohesion: 0.18
Nodes (8): nextConfig, next, cinzel, cormorant, hanken, metadata, viewport, SITE_URL

### Community 61 - "(site)/page.tsx"
Cohesion: 0.18
Nodes (15): HomePage(), JsonLd(), PERCORSO, Photo(), splitQuote(), Course, Percorso(), EASE (+7 more)

### Community 63 - "log-error/route.ts"
Cohesion: 0.38
Nodes (5): hits, POST(), tooMany(), cut(), saveError()

### Community 66 - "(panel)/menu/page.tsx"
Cohesion: 0.47
Nodes (4): qrcode, AdminMenuPage(), metadata, QrCard()

## Knowledge Gaps
- **14 isolated node(s):** `react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `@types/node`, `@types/qrcode` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 323 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `index.ts`, `auth.ts`, `Icons.tsx`, `event.ts`, `events.ts`, `package.json`, `BookingWizard.tsx`, `gestore-prometeo-2026/actions.ts`, `ManageBooking.tsx`, `MenuTranslations.tsx`, `site.ts`, `PromotionsManager.tsx`, `Card`, `MenuPages.tsx`, `BookingsBoard.tsx`, `clienti/page.tsx`, `CookieNotice.tsx`, `auguri/[code]/page.tsx`, `ImagePicker.tsx`, `prenota/actions.ts`, `CookieConsent.tsx`, `MenuEditor.tsx`, `(site)/page.tsx`?**
  _High betweenness centrality (0.225) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `BookingWizard()` (e.g. with `IconCalendar()` and `IconClock()`) actually correct?**
  _`BookingWizard()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `react-dom`, `tailwindcss`, `@tailwindcss/postcss` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `src/app/globals.css (@theme tokens)` connect `README - Prometeo Fine Dining sito web` to `next`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10796221322537113 - nodes in this community are weakly interconnected._
- **Should `Icons.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05630252100840336 - nodes in this community are weakly interconnected._