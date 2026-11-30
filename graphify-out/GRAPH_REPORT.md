# Graph Report - PrometeoBook  (2026-11-30)

## Corpus Check
- 151 files · ~90,276 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 1110 nodes · 3533 edges · 53 communities (34 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 85 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5b17477a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.ts
- Emblem
- pwa.ts
- EventPopup.tsx
- whatsapp.ts
- README - Prometeo Fine Dining sito web
- BookingWizard.tsx
- package.json
- CookieNotice.tsx
- auth.ts
- compilerOptions
- Prometeo Gestione Staff Web App
- 2026-10-13_app-gestione.sql
- public.whatsapp_messages
- postcss.config.mjs
- vercel.json
- Messaggi WhatsApp da far approvare a Meta
- BookingsBoard.tsx
- gestore-prometeo-2026/actions.ts
- logError
- instrumentation-client.ts
- 2026-10-15_error-logs.sql
- PhoneInput.tsx
- dependencies
- devDependencies
- scripts
- 2026-10-25_promozioni-compleanni.sql
- eslint.config.mjs
- (panel)/menu/page.tsx
- MenuPages.tsx
- types.ts
- prenota/actions.ts
- MenuView.tsx
- Icons.tsx
- (site)/page.tsx
- next
- PromotionsManager.tsx
- birthday.ts
- messages.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 64 edges
2. `BookingWizard()` - 41 edges
3. `formatDateLong()` - 41 edges
4. `base()` - 39 edges
5. `react` - 38 edges
6. `logError()` - 37 edges
7. `README - Prometeo Fine Dining sito web` - 37 edges
8. `romeNow()` - 33 edges
9. `addDays()` - 28 edges
10. `IconChevron()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Design pre-delivery checklist` --semantically_similar_to--> `Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px)`  [INFERRED] [semantically similar]
  design-system/prometeo-fine-dining/MASTER.md → CLAUDE.md
- `Design pre-delivery checklist` --semantically_similar_to--> `No invented content rule`  [INFERRED] [semantically similar]
  design-system/prometeo-fine-dining/MASTER.md → CLAUDE.md
- `createTemplates()` --calls--> `createRequest()`  [EXTRACTED]
  scripts/whatsapp.ts → src/lib/whatsapp/templates.ts
- `test()` --calls--> `sendComponents()`  [EXTRACTED]
  scripts/whatsapp.ts → src/lib/whatsapp/templates.ts
- `test()` --calls--> `toE164()`  [EXTRACTED]
  scripts/whatsapp.ts → src/lib/whatsapp/ycloud.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Brand design tokens (color, type, spacing, motion)** — design_system_prometeo_fine_dining_master_color_tokens, design_system_prometeo_fine_dining_master_typography, design_system_prometeo_fine_dining_master_spacing, design_system_prometeo_fine_dining_master_motion_rules, design_system_prometeo_fine_dining_master_components [EXTRACTED 1.00]
- **App icon composition: logo mark + wordmark + palette** — design_app_icon_icon_1024_hand_flame_logo, design_app_icon_icon_1024_gestione_wordmark, design_app_icon_icon_1024_gold_on_black_palette [EXTRACTED 1.00]
- **Gestione brand lockup composition** — design_app_icon_lockup_1024_hand_flame_mark, design_app_icon_lockup_1024_gestione_wordmark, design_app_icon_lockup_1024_gold_brand_color [EXTRACTED 1.00]
- **Prometeo Gestione staff app UI** — design_system_prometeo_fine_dining_master_staff_app_design, design_system_prometeo_fine_dining_master_request_card, design_system_prometeo_fine_dining_master_timeline_in_sala, design_system_prometeo_fine_dining_master_whatsapp_status_ui, design_system_prometeo_fine_dining_master_app_icon [EXTRACTED 1.00]
- **Booking request lifecycle (request, staff decision, WhatsApp reply, customer edit)** — readme_booking_flow, readme_booking_states, readme_accept_reject_flow, readme_whatsapp_ycloud, readme_customer_booking_page, readme_create_booking_function [INFERRED 0.85]

## Communities (53 total, 19 thin omitted)

### Community 0 - "index.ts"
Cohesion: 0.12
Nodes (28): POST(), metadata, SettingsPage(), address(), templateValues(), advances(), alertStaff(), explain() (+20 more)

### Community 1 - "Emblem"
Cohesion: 0.22
Nodes (9): loginAction(), LoginPage(), metadata, NotFound(), LoginForm(), Emblem(), Wordmark(), Footer() (+1 more)

### Community 2 - "pwa.ts"
Cohesion: 0.10
Nodes (21): icons(), OUT, png(), splashes(), png(), sizes, tiles, tx0 (+13 more)

### Community 3 - "EventPopup.tsx"
Cohesion: 0.10
Nodes (47): motion, SiteLayout(), EventBanner(), EventPopup(), markSeen(), Popup(), seenBefore(), clamp() (+39 more)

### Community 4 - "whatsapp.ts"
Cohesion: 0.17
Nodes (24): bad(), check(), [command = "check", arg], commands, createTemplates(), createWebhook(), deleteTemplate(), die() (+16 more)

### Community 5 - "README - Prometeo Fine Dining sito web"
Cohesion: 0.06
Nodes (54): AGENTS.md, Data model chain (types.ts -> schemas.ts -> seed.ts -> admin forms), Graphify Update Workflow, graphify knowledge graph workflow, Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px), Design System MASTER - Prometeo Fine Dining, App icon (logo + GESTIONE, Penpot export), Color Tokens (ink, ink-2, ink-3, cream, gold, gold-deep, paper, ember) (+46 more)

### Community 6 - "BookingWizard.tsx"
Cohesion: 0.07
Nodes (78): Availability, cancelMyBooking(), changeMyBooking(), fullMessage(), getAvailability(), submitBooking(), BookingPage(), metadata (+70 more)

### Community 7 - "package.json"
Cohesion: 0.14
Nodes (13): name, private, version, react-dom, tailwindcss, @tailwindcss/postcss, @types/node, @types/qrcode (+5 more)

### Community 8 - "CookieNotice.tsx"
Cohesion: 0.14
Nodes (19): metadata, Page(), metadata, Page(), metadata, Page(), metadata, Page() (+11 more)

### Community 9 - "auth.ts"
Cohesion: 0.12
Nodes (26): @supabase/ssr, @supabase/supabase-js, db, force, steps, logoutAction(), Admin, getAdmin (+18 more)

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
Cohesion: 0.06
Nodes (71): acceptBookingAction(), answer(), AnswerResult, cancelBookingAction(), declineBookingAction(), deleteBookingAction(), EventPage(), metadata (+63 more)

### Community 23 - "gestore-prometeo-2026/actions.ts"
Cohesion: 0.05
Nodes (89): zod, applyTranslationsAction(), cookieOpts, createBookingAction(), declineSchema, deleteCategoryAction(), deleteDishAction(), deviceSchema (+81 more)

### Community 24 - "logError"
Cohesion: 0.13
Nodes (18): GET(), GET(), hits, POST(), tooMany(), metadata, PromotionsPage(), saveBirthdayConsent() (+10 more)

### Community 27 - "PhoneInput.tsx"
Cohesion: 0.20
Nodes (12): Flag(), FLAGS, PhoneInput(), byDial, byIso, COUNTRIES, CountryIso, DEFAULT_COUNTRY (+4 more)

### Community 28 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, motion, next, qrcode, react, react-dom, server-only, @supabase/ssr (+3 more)

### Community 29 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/qrcode, @types/react (+3 more)

### Community 30 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, assets:app, assets:favicon, assets:map, build, dev, lint, seed:supabase (+3 more)

### Community 32 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 34 - "(panel)/menu/page.tsx"
Cohesion: 0.47
Nodes (4): qrcode, AdminMenuPage(), metadata, QrCard()

### Community 40 - "MenuPages.tsx"
Cohesion: 0.14
Nodes (19): EnglishMenuPage(), metadata, MenuPage(), metadata, EnglishTableMenuPage(), metadata, metadata, TableMenuPage() (+11 more)

### Community 41 - "types.ts"
Cohesion: 0.08
Nodes (37): server-only, metadata, NotificationsPage(), announce(), BookingEvent, clip(), currentDevice(), describe() (+29 more)

### Community 43 - "prenota/actions.ts"
Cohesion: 0.10
Nodes (28): BirthdayLinkPage(), metadata, metadata, ShortLinkPage(), birthdayBookingSchema, BookingInput, BookingResult, bookingSchema (+20 more)

### Community 47 - "MenuView.tsx"
Cohesion: 0.33
Nodes (10): DishSheet(), DishRow(), matches(), MenuView(), allergenName(), ALLERGENS, DISH_TAGS, tagLabel() (+2 more)

### Community 48 - "Icons.tsx"
Cohesion: 0.08
Nodes (58): registerDeviceAction(), removeDeviceAction(), testPushAction(), updateDevicePrefsAction(), PanelLayout(), AdminNav(), Count(), ITEMS (+50 more)

### Community 49 - "(site)/page.tsx"
Cohesion: 0.18
Nodes (18): HomePage(), JsonLd(), PERCORSO, Photo(), splitQuote(), Hero(), Props, Course (+10 more)

### Community 50 - "next"
Cohesion: 0.15
Nodes (8): nextConfig, next, cinzel, cormorant, hanken, metadata, viewport, SITE_URL

### Community 51 - "PromotionsManager.tsx"
Cohesion: 0.07
Nodes (71): react, ActionResult, clearErrorLogsAction(), removeBirthdayAction(), testErrorLogAction(), created, CustomersPage(), daysBetween() (+63 more)

### Community 52 - "birthday.ts"
Cohesion: 0.14
Nodes (22): allowedDates(), BIRTHDAY_KEEP_MONTHS, birthdayTerms(), birthdayDatesFor(), BirthdayInvite, DAYS_IN, dueOccurrence(), enDay() (+14 more)

### Community 53 - "messages.ts"
Cohesion: 0.16
Nodes (20): birthdayLink(), birthdayOffer(), birthdayText(), birthdayTooLong(), birthdayValues(), MessageBooking, WhatsappKind, BIRTHDAY_TEMPLATE (+12 more)

## Knowledge Gaps
- **239 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+234 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 295 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Emblem`, `pwa.ts`, `EventPopup.tsx`, `BookingWizard.tsx`, `package.json`, `CookieNotice.tsx`, `types.ts`, `MenuPages.tsx`, `prenota/actions.ts`, `auth.ts`, `MenuView.tsx`, `Icons.tsx`, `(site)/page.tsx`, `PromotionsManager.tsx`, `BookingsBoard.tsx`, `gestore-prometeo-2026/actions.ts`, `logError`?**
  _High betweenness centrality (0.247) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `BookingWizard()` (e.g. with `IconCalendar()` and `IconClock()`) actually correct?**
  _`BookingWizard()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _239 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11553030303030302 - nodes in this community are weakly interconnected._
- **Why does `src/app/globals.css (@theme tokens)` connect `README - Prometeo Fine Dining sito web` to `next`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `pwa.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._
- **Should `EventPopup.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09740259740259741 - nodes in this community are weakly interconnected._