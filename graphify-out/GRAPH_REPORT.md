# Graph Report - PrometeoBook  (2026-12-03)

## Corpus Check
- 151 files · ~92,646 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 1119 nodes · 3568 edges · 58 communities (39 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `73c52d52`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.ts
- auth.ts
- Icons.tsx
- react
- messages.ts
- README - Prometeo Fine Dining sito web
- BookingWizard.tsx
- package.json
- customers.ts
- gestore-prometeo-2026/actions.ts
- compilerOptions
- Prometeo Gestione Staff Web App
- 2026-10-13_app-gestione.sql
- public.whatsapp_messages
- postcss.config.mjs
- vercel.json
- Messaggi WhatsApp da far approvare a Meta
- BookingsBoard.tsx
- MenuTranslations.tsx
- errors.ts
- instrumentation-client.ts
- 2026-10-15_error-logs.sql
- time.ts
- dependencies
- devDependencies
- scripts
- 2026-10-25_promozioni-compleanni.sql
- romeNow
- PhoneInput.tsx
- next
- events.ts
- types.ts
- birthday-booking.ts
- MenuEditor.tsx
- SettingsForm.tsx
- logError
- seed.ts
- PromotionsManager.tsx
- clienti/page.tsx
- MyBookings.tsx
- prenota/actions.ts
- Card
- capitalize
- pwa.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 63 edges
2. `BookingWizard()` - 42 edges
3. `formatDateLong()` - 41 edges
4. `base()` - 39 edges
5. `react` - 38 edges
6. `logError()` - 38 edges
7. `README - Prometeo Fine Dining sito web` - 37 edges
8. `romeNow()` - 33 edges
9. `addDays()` - 28 edges
10. `telHref()` - 26 edges

## Surprising Connections (you probably didn't know these)
- `Design pre-delivery checklist` --semantically_similar_to--> `Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px)`  [INFERRED] [semantically similar]
  design-system/prometeo-fine-dining/MASTER.md → CLAUDE.md
- `Design pre-delivery checklist` --semantically_similar_to--> `No invented content rule`  [INFERRED] [semantically similar]
  design-system/prometeo-fine-dining/MASTER.md → CLAUDE.md
- `test()` --calls--> `toE164()`  [EXTRACTED]
  scripts/whatsapp.ts → src/lib/whatsapp/ycloud.ts
- `Prometeo Fine Dining Website` --references--> `Motion Rules (fade+slide-up, stagger, reducedMotion user)`  [EXTRACTED]
  README.md → design-system/prometeo-fine-dining/MASTER.md
- `App icon (logo + GESTIONE, Penpot export)` --conceptually_related_to--> `Prometeo Gestione staff app (installable PWA)`  [INFERRED]
  design-system/prometeo-fine-dining/MASTER.md → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Brand design tokens (color, type, spacing, motion)** — design_system_prometeo_fine_dining_master_color_tokens, design_system_prometeo_fine_dining_master_typography, design_system_prometeo_fine_dining_master_spacing, design_system_prometeo_fine_dining_master_motion_rules, design_system_prometeo_fine_dining_master_components [EXTRACTED 1.00]
- **App icon composition: logo mark + wordmark + palette** — design_app_icon_icon_1024_hand_flame_logo, design_app_icon_icon_1024_gestione_wordmark, design_app_icon_icon_1024_gold_on_black_palette [EXTRACTED 1.00]
- **Gestione brand lockup composition** — design_app_icon_lockup_1024_hand_flame_mark, design_app_icon_lockup_1024_gestione_wordmark, design_app_icon_lockup_1024_gold_brand_color [EXTRACTED 1.00]
- **Prometeo Gestione staff app UI** — design_system_prometeo_fine_dining_master_staff_app_design, design_system_prometeo_fine_dining_master_request_card, design_system_prometeo_fine_dining_master_timeline_in_sala, design_system_prometeo_fine_dining_master_whatsapp_status_ui, design_system_prometeo_fine_dining_master_app_icon [EXTRACTED 1.00]
- **Booking request lifecycle (request, staff decision, WhatsApp reply, customer edit)** — readme_booking_flow, readme_booking_states, readme_accept_reject_flow, readme_whatsapp_ycloud, readme_customer_booking_page, readme_create_booking_function [INFERRED 0.85]

## Communities (58 total, 19 thin omitted)

### Community 0 - "index.ts"
Cohesion: 0.11
Nodes (29): POST(), metadata, SettingsPage(), BIRTHDAY_KEEP_MONTHS, DeclineMessage, WA_KIND_LABEL, advances(), explain() (+21 more)

### Community 1 - "auth.ts"
Cohesion: 0.16
Nodes (23): server-only, @supabase/ssr, GET(), loginAction(), LoginPage(), metadata, LoginForm(), Admin (+15 more)

### Community 2 - "Icons.tsx"
Cohesion: 0.05
Nodes (80): logoutAction(), registerDeviceAction(), removeDeviceAction(), testPushAction(), updateDevicePrefsAction(), PanelLayout(), NotFound(), HomePage() (+72 more)

### Community 3 - "react"
Cohesion: 0.09
Nodes (54): motion, react, SiteLayout(), EventBanner(), EventPopup(), markSeen(), Popup(), seenBefore() (+46 more)

### Community 4 - "messages.ts"
Cohesion: 0.07
Nodes (51): bad(), check(), [command = "check", arg], commands, createTemplates(), createWebhook(), deleteTemplate(), die() (+43 more)

### Community 5 - "README - Prometeo Fine Dining sito web"
Cohesion: 0.06
Nodes (54): AGENTS.md, Data model chain (types.ts -> schemas.ts -> seed.ts -> admin forms), Graphify Update Workflow, graphify knowledge graph workflow, Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px), Design System MASTER - Prometeo Fine Dining, App icon (logo + GESTIONE, Penpot export), Color Tokens (ink, ink-2, ink-3, cream, gold, gold-deep, paper, ember) (+46 more)

### Community 6 - "BookingWizard.tsx"
Cohesion: 0.17
Nodes (31): Availability, AppliedPromo(), BirthdayLinkProps, BirthdayOffer(), BookingWizard(), Consent(), Done(), isPhoneDevice() (+23 more)

### Community 7 - "package.json"
Cohesion: 0.12
Nodes (16): eslintConfig, name, private, version, eslint, eslint-config-next, react-dom, tailwindcss (+8 more)

### Community 8 - "customers.ts"
Cohesion: 0.17
Nodes (28): BookingsPage(), metadata, saveBirthdayConsent(), BookingsBoard(), Capacity(), DayChip, Row, Timeline() (+20 more)

### Community 9 - "gestore-prometeo-2026/actions.ts"
Cohesion: 0.07
Nodes (51): zod, ActionResult, applyTranslationsAction(), clearErrorLogsAction(), cookieOpts, createBookingAction(), declineSchema, deleteCategoryAction() (+43 more)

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

### Community 21 - "BookingsBoard.tsx"
Cohesion: 0.17
Nodes (27): acceptBookingAction(), answer(), AnswerResult, cancelBookingAction(), declineBookingAction(), deleteBookingAction(), dayHref(), DayStrip() (+19 more)

### Community 23 - "MenuTranslations.tsx"
Cohesion: 0.11
Nodes (31): ExportModal(), FIELD_LABEL, ImportModal(), Option(), ReviewFilter, Row, RowCard(), Section() (+23 more)

### Community 24 - "errors.ts"
Cohesion: 0.24
Nodes (7): hits, POST(), tooMany(), onRequestError(), cut(), describe(), saveError()

### Community 27 - "time.ts"
Cohesion: 0.12
Nodes (27): getAvailability(), dayPromotions(), Calendar(), monthStart(), shiftMonth(), WD, WD_FULL, PromoBadge() (+19 more)

### Community 28 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, motion, next, qrcode, react, react-dom, server-only, @supabase/ssr (+3 more)

### Community 29 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/qrcode, @types/react (+3 more)

### Community 30 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, assets:app, assets:favicon, assets:map, build, dev, lint, seed:supabase (+3 more)

### Community 32 - "romeNow"
Cohesion: 0.22
Nodes (16): CustomersPage(), NotFound(), plural(), EventPage(), metadata, EventManager(), STATE, blank() (+8 more)

### Community 34 - "PhoneInput.tsx"
Cohesion: 0.20
Nodes (12): Flag(), FLAGS, PhoneInput(), byDial, byIso, COUNTRIES, CountryIso, DEFAULT_COUNTRY (+4 more)

### Community 40 - "next"
Cohesion: 0.05
Nodes (55): nextConfig, next, cinzel, cormorant, hanken, metadata, viewport, metadata (+47 more)

### Community 41 - "events.ts"
Cohesion: 0.16
Nodes (18): metadata, NotificationsPage(), BookingEvent, clip(), currentDevice(), describe(), guests(), shortDate() (+10 more)

### Community 42 - "types.ts"
Cohesion: 0.10
Nodes (20): esc(), notifyNewBooking(), BirthdaySettings, BirthdayTerms, Booking, BookingChange, BookingSettings, CategoryText (+12 more)

### Community 43 - "birthday-booking.ts"
Cohesion: 0.17
Nodes (17): metadata, ShortLinkPage(), GuestBookingPage(), metadata, GuestBookingSection(), birthdayDatesFor(), BirthdayInvite, findInvite() (+9 more)

### Community 47 - "MenuEditor.tsx"
Cohesion: 0.19
Nodes (23): CatDraft, CategoryModal(), DishDraft, DishModal(), EnglishFields(), MenuEditor(), move(), TrBadge() (+15 more)

### Community 48 - "SettingsForm.tsx"
Cohesion: 0.21
Nodes (13): uploadImageAction(), ImagePicker(), POSTER_SIDE, shrink(), Closures(), SettingsForm(), WhatsappSetup, iconBtn (+5 more)

### Community 49 - "logError"
Cohesion: 0.26
Nodes (11): GET(), metadata, PromotionsPage(), birthdayTerms(), dueOccurrence(), isLeap(), occurrence(), logError() (+3 more)

### Community 50 - "seed.ts"
Cohesion: 0.24
Nodes (8): @supabase/supabase-js, db, force, steps, lunchDinner, seedCategories, seedDishes, seedSettings

### Community 51 - "PromotionsManager.tsx"
Cohesion: 0.20
Nodes (19): BirthdayCard(), Chip(), Editor(), monthCells(), MonthHeader(), monthStart(), Overview(), PERCENTS (+11 more)

### Community 52 - "clienti/page.tsx"
Cohesion: 0.13
Nodes (25): created, daysBetween(), Detail(), metadata, UpcomingBirthdays(), when(), STATUS, IconGift() (+17 more)

### Community 53 - "MyBookings.tsx"
Cohesion: 0.36
Nodes (9): MyBookings(), onStorage(), forgetBooking(), read(), rememberBooking(), RememberedBooking, rememberedBookings(), storedBookings() (+1 more)

### Community 54 - "prenota/actions.ts"
Cohesion: 0.15
Nodes (24): BirthdayLinkPage(), metadata, birthdayBookingSchema, BookingInput, BookingResult, bookingSchema, cancelMyBooking(), changeMyBooking() (+16 more)

### Community 55 - "Card"
Cohesion: 0.43
Nodes (5): qrcode, AdminMenuPage(), metadata, QrCard(), Card()

### Community 56 - "capitalize"
Cohesion: 0.21
Nodes (11): metadata, RequestsPage(), BookingPage(), maxDuration, metadata, Request, Filter, RequestDay (+3 more)

### Community 58 - "pwa.ts"
Cohesion: 0.10
Nodes (21): icons(), OUT, png(), splashes(), png(), sizes, tiles, tx0 (+13 more)

## Knowledge Gaps
- **243 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+238 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 299 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `auth.ts`, `Icons.tsx`, `react`, `BookingWizard.tsx`, `package.json`, `gestore-prometeo-2026/actions.ts`, `BookingsBoard.tsx`, `MenuTranslations.tsx`, `errors.ts`, `romeNow`, `events.ts`, `birthday-booking.ts`, `MenuEditor.tsx`, `SettingsForm.tsx`, `PromotionsManager.tsx`, `clienti/page.tsx`, `prenota/actions.ts`, `capitalize`, `pwa.ts`?**
  _High betweenness centrality (0.257) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `BookingWizard()` (e.g. with `IconCalendar()` and `IconClock()`) actually correct?**
  _`BookingWizard()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _243 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1051693404634581 - nodes in this community are weakly interconnected._
- **Why does `src/app/globals.css (@theme tokens)` connect `README - Prometeo Fine Dining sito web` to `next`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Should `Icons.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05131578947368421 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.08680555555555555 - nodes in this community are weakly interconnected._