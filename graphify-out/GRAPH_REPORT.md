# Graph Report - PrometeoBook  (2026-12-12)

## Corpus Check
- 151 files · ~92,768 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 1120 nodes · 3568 edges · 49 communities (30 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a502c847`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.ts
- auth.ts
- time.ts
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
- MenuEditor.tsx
- errors.ts
- instrumentation-client.ts
- 2026-10-15_error-logs.sql
- PromotionsManager.tsx
- dependencies
- devDependencies
- scripts
- 2026-10-25_promozioni-compleanni.sql
- PhoneInput.tsx
- next
- events.ts
- types.ts
- birthday.ts
- logError
- seed.ts
- prenota/actions.ts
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

## Communities (49 total, 19 thin omitted)

### Community 0 - "index.ts"
Cohesion: 0.11
Nodes (29): POST(), metadata, SettingsPage(), advances(), alertStaff(), explain(), handleWebhookEvent(), isStop() (+21 more)

### Community 1 - "auth.ts"
Cohesion: 0.17
Nodes (21): @supabase/ssr, loginAction(), LoginPage(), metadata, LoginForm(), Admin, getAdmin, localPassword() (+13 more)

### Community 2 - "time.ts"
Cohesion: 0.07
Nodes (45): NotFound(), SiteLayout(), HomePage(), JsonLd(), PERCORSO, Photo(), splitQuote(), EnglishTableMenuPage() (+37 more)

### Community 3 - "react"
Cohesion: 0.12
Nodes (42): motion, EventBanner(), EventPopup(), markSeen(), Popup(), seenBefore(), clamp(), EVENT_TEXT (+34 more)

### Community 4 - "messages.ts"
Cohesion: 0.06
Nodes (59): bad(), check(), [command = "check", arg], commands, createTemplates(), createWebhook(), deleteTemplate(), die() (+51 more)

### Community 5 - "README - Prometeo Fine Dining sito web"
Cohesion: 0.06
Nodes (54): AGENTS.md, Data model chain (types.ts -> schemas.ts -> seed.ts -> admin forms), Graphify Update Workflow, graphify knowledge graph workflow, Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px), Design System MASTER - Prometeo Fine Dining, App icon (logo + GESTIONE, Penpot export), Color Tokens (ink, ink-2, ink-3, cream, gold, gold-deep, paper, ember) (+46 more)

### Community 6 - "BookingWizard.tsx"
Cohesion: 0.05
Nodes (121): AnswerResult, logoutAction(), created, daysBetween(), Detail(), metadata, UpcomingBirthdays(), when() (+113 more)

### Community 7 - "package.json"
Cohesion: 0.12
Nodes (16): eslintConfig, name, private, version, eslint, eslint-config-next, react-dom, tailwindcss (+8 more)

### Community 8 - "customers.ts"
Cohesion: 0.15
Nodes (34): BookingsPage(), metadata, metadata, RequestsPage(), getAvailability(), BookingsBoard(), Capacity(), DayChip (+26 more)

### Community 9 - "gestore-prometeo-2026/actions.ts"
Cohesion: 0.06
Nodes (58): zod, acceptBookingAction(), ActionResult, answer(), applyTranslationsAction(), cancelBookingAction(), clearErrorLogsAction(), cookieOpts (+50 more)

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

### Community 23 - "MenuEditor.tsx"
Cohesion: 0.06
Nodes (79): qrcode, uploadImageAction(), CustomersPage(), NotFound(), plural(), EventPage(), metadata, AdminMenuPage() (+71 more)

### Community 24 - "errors.ts"
Cohesion: 0.38
Nodes (5): hits, POST(), tooMany(), cut(), saveError()

### Community 27 - "PromotionsManager.tsx"
Cohesion: 0.10
Nodes (41): metadata, PromotionsPage(), blank(), Chip(), Editor(), monthCells(), MonthHeader(), monthStart() (+33 more)

### Community 28 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, motion, next, qrcode, react, react-dom, server-only, @supabase/ssr (+3 more)

### Community 29 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/qrcode, @types/react (+3 more)

### Community 30 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, assets:app, assets:favicon, assets:map, build, dev, lint, seed:supabase (+3 more)

### Community 34 - "PhoneInput.tsx"
Cohesion: 0.20
Nodes (12): Flag(), FLAGS, PhoneInput(), byDial, byIso, COUNTRIES, CountryIso, DEFAULT_COUNTRY (+4 more)

### Community 40 - "next"
Cohesion: 0.06
Nodes (50): nextConfig, next, react, cinzel, cormorant, hanken, metadata, viewport (+42 more)

### Community 41 - "events.ts"
Cohesion: 0.15
Nodes (20): server-only, metadata, NotificationsPage(), onRequestError(), BookingEvent, clip(), describe(), guests() (+12 more)

### Community 42 - "types.ts"
Cohesion: 0.12
Nodes (15): BookingChange, BookingDetails, BookingSettings, CategoryText, Closure, DayHours, GuestChange, MenuData (+7 more)

### Community 43 - "birthday.ts"
Cohesion: 0.13
Nodes (22): allowedDates(), BIRTHDAY_CONSENT, BIRTHDAY_KEEP_MONTHS, birthdayTerms(), BirthdayInvite, findInvite(), DAYS_IN, dueOccurrence() (+14 more)

### Community 49 - "logError"
Cohesion: 0.43
Nodes (6): GET(), GET(), describe(), logError(), newShortCode(), sendDueBirthdays()

### Community 50 - "seed.ts"
Cohesion: 0.24
Nodes (8): @supabase/supabase-js, db, force, steps, lunchDinner, seedCategories, seedDishes, seedSettings

### Community 54 - "prenota/actions.ts"
Cohesion: 0.10
Nodes (32): metadata, metadata, ShortLinkPage(), birthdayBookingSchema, BookingInput, BookingResult, bookingSchema, cancelMyBooking() (+24 more)

### Community 58 - "pwa.ts"
Cohesion: 0.06
Nodes (47): icons(), OUT, png(), splashes(), png(), sizes, tiles, tx0 (+39 more)

## Knowledge Gaps
- **14 isolated node(s):** `react-dom`, `@tailwindcss/postcss`, `@types/node`, `@types/qrcode`, `@types/react` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 301 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `auth.ts`, `time.ts`, `react`, `BookingWizard.tsx`, `package.json`, `gestore-prometeo-2026/actions.ts`, `events.ts`, `prenota/actions.ts`, `MenuEditor.tsx`, `pwa.ts`, `PromotionsManager.tsx`?**
  _High betweenness centrality (0.245) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `BookingWizard()` (e.g. with `IconCalendar()` and `IconClock()`) actually correct?**
  _`BookingWizard()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `react-dom`, `@tailwindcss/postcss`, `@types/node` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11260504201680673 - nodes in this community are weakly interconnected._
- **Why does `src/app/globals.css (@theme tokens)` connect `README - Prometeo Fine Dining sito web` to `next`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `time.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0671602326811211 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.11524822695035461 - nodes in this community are weakly interconnected._