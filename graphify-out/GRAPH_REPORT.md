# Graph Report - PrometeoBook  (2026-11-02)

## Corpus Check
- 138 files · ~83,263 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 1, .ico 1)

## Summary
- 1050 nodes · 3277 edges · 59 communities (40 shown, 19 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 82 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `21261a7a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.ts
- Emblem
- pwa.ts
- CookieConsent.tsx
- whatsapp.ts
- README - Prometeo Fine Dining sito web
- BookingWizard.tsx
- package.json
- messages.ts
- gestore-prometeo-2026/actions.ts
- compilerOptions
- Prometeo Gestione Staff Web App
- 2026-10-13_app-gestione.sql
- public.whatsapp_messages
- postcss.config.mjs
- vercel.json
- Messaggi WhatsApp da far approvare a Meta
- time.ts
- PromotionsManager.tsx
- logError
- instrumentation-client.ts
- 2026-10-15_error-logs.sql
- PhoneInput.tsx
- dependencies
- devDependencies
- scripts
- 2026-10-25_promozioni-compleanni.sql
- eslint.config.mjs
- types.ts
- MenuPages.tsx
- events.ts
- prenota/actions.ts
- auguri/[code]/page.tsx
- MenuView.tsx
- pwa.tsx
- (site)/page.tsx
- next
- clienti/page.tsx
- birthday.ts
- templates.ts
- make-map.ts
- NotificationsPanel.tsx
- (panel)/layout.tsx
- GuestBookingSection.tsx
- AdminNav.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 56 edges
2. `BookingWizard()` - 41 edges
3. `formatDateLong()` - 39 edges
4. `base()` - 37 edges
5. `logError()` - 37 edges
6. `README - Prometeo Fine Dining sito web` - 37 edges
7. `react` - 32 edges
8. `romeNow()` - 29 edges
9. `addDays()` - 26 edges
10. `telHref()` - 25 edges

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

## Communities (59 total, 19 thin omitted)

### Community 0 - "index.ts"
Cohesion: 0.11
Nodes (26): POST(), metadata, SettingsPage(), WhatsappMessage, advances(), alertStaff(), explain(), handleWebhookEvent() (+18 more)

### Community 1 - "Emblem"
Cohesion: 0.18
Nodes (14): NotFound(), SiteLayout(), Hero(), Props, IconArrow(), IconStar(), Emblem(), Wordmark() (+6 more)

### Community 2 - "pwa.ts"
Cohesion: 0.19
Nodes (15): icons(), OUT, png(), splashes(), AdminRootLayout(), metadata, viewport, PwaClient() (+7 more)

### Community 3 - "CookieConsent.tsx"
Cohesion: 0.19
Nodes (18): metadata, CookieConsent(), TEXT, arePreferencesOpen(), clearGoogleCookies(), CookieChoice, GOOGLE_TAG_ID, isPrivatePath() (+10 more)

### Community 4 - "whatsapp.ts"
Cohesion: 0.19
Nodes (22): bad(), check(), [command = "check", arg], commands, createTemplates(), createWebhook(), deleteTemplate(), die() (+14 more)

### Community 5 - "README - Prometeo Fine Dining sito web"
Cohesion: 0.06
Nodes (59): AGENTS.md, Data model chain (types.ts -> schemas.ts -> seed.ts -> admin forms), Graphify Update Workflow, graphify knowledge graph workflow, Pre-Delivery Checks (typecheck, lint, build, mobile 320-430px), Design System MASTER - Prometeo Fine Dining, App icon (logo + GESTIONE, Penpot export), Color Tokens (ink, ink-2, ink-3, cream, gold, gold-deep, paper, ember) (+51 more)

### Community 6 - "BookingWizard.tsx"
Cohesion: 0.06
Nodes (101): acceptBookingAction(), answer(), AnswerResult, cancelBookingAction(), declineBookingAction(), deleteBookingAction(), Detail(), Availability (+93 more)

### Community 7 - "package.json"
Cohesion: 0.13
Nodes (14): name, private, version, motion, react-dom, tailwindcss, @tailwindcss/postcss, @types/node (+6 more)

### Community 8 - "messages.ts"
Cohesion: 0.13
Nodes (21): BirthdayCard(), address(), birthdayLink(), birthdayOffer(), birthdayText(), birthdayTooLong(), birthdayValues(), bothDates() (+13 more)

### Community 9 - "gestore-prometeo-2026/actions.ts"
Cohesion: 0.06
Nodes (66): @supabase/ssr, @supabase/supabase-js, zod, ActionResult, applyTranslationsAction(), clearErrorLogsAction(), cookieOpts, createBookingAction() (+58 more)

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

### Community 21 - "time.ts"
Cohesion: 0.09
Nodes (51): BookingsPage(), metadata, metadata, RequestsPage(), DayChip, Row, RequestDay, Calendar() (+43 more)

### Community 23 - "PromotionsManager.tsx"
Cohesion: 0.05
Nodes (94): qrcode, react, removeBirthdayAction(), uploadImageAction(), AdminMenuPage(), metadata, ImagePicker(), shrink() (+86 more)

### Community 24 - "logError"
Cohesion: 0.16
Nodes (16): GET(), GET(), hits, POST(), tooMany(), metadata, PromotionsPage(), onRequestError() (+8 more)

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

### Community 34 - "types.ts"
Cohesion: 0.08
Nodes (24): db, force, steps, STATUS, lunchDinner, seedCategories, seedDishes, seedSettings (+16 more)

### Community 40 - "MenuPages.tsx"
Cohesion: 0.16
Nodes (16): EnglishMenuPage(), metadata, MenuPage(), metadata, EnglishTableMenuPage(), metadata, metadata, TableMenuPage() (+8 more)

### Community 41 - "events.ts"
Cohesion: 0.15
Nodes (21): server-only, metadata, NotificationsPage(), announce(), BookingEvent, clip(), currentDevice(), describe() (+13 more)

### Community 42 - "prenota/actions.ts"
Cohesion: 0.17
Nodes (18): birthdayBookingSchema, BookingInput, BookingResult, bookingSchema, changeMyBooking(), changeSchema, checkSlot(), fullMessage() (+10 more)

### Community 43 - "auguri/[code]/page.tsx"
Cohesion: 0.20
Nodes (15): BirthdayLinkPage(), metadata, metadata, ShortLinkPage(), birthdayLabel(), offerValidity(), blocked(), clientIp() (+7 more)

### Community 47 - "MenuView.tsx"
Cohesion: 0.27
Nodes (13): DishSheet(), DishRow(), matches(), MenuView(), allergenName(), ALLERGENS, DISH_TAGS, tagLabel() (+5 more)

### Community 48 - "pwa.tsx"
Cohesion: 0.24
Nodes (16): registerDeviceAction(), detectPlatform(), deviceLabel(), emit(), envSnapshot(), InstallEvent, isStandalone(), keyToBytes() (+8 more)

### Community 49 - "(site)/page.tsx"
Cohesion: 0.22
Nodes (14): HomePage(), JsonLd(), PERCORSO, Photo(), splitQuote(), Course, Percorso(), IconPin() (+6 more)

### Community 50 - "next"
Cohesion: 0.15
Nodes (9): nextConfig, next, LABEL, remember(), LANG_COOKIE, SITE_URL, config, proxy() (+1 more)

### Community 51 - "clienti/page.tsx"
Cohesion: 0.23
Nodes (14): created, CustomersPage(), daysBetween(), metadata, NotFound(), plural(), UpcomingBirthdays(), when() (+6 more)

### Community 52 - "birthday.ts"
Cohesion: 0.19
Nodes (13): BIRTHDAY_CONSENT, BIRTHDAY_KEEP_MONTHS, DAYS_IN, dueOccurrence(), enDay(), isLeap(), itArt(), itLong() (+5 more)

### Community 53 - "templates.ts"
Cohesion: 0.23
Nodes (12): ALL_TEMPLATES, buttonUrl(), cleanParam(), createRequest(), fill(), filledBody(), renderMessage(), SAMPLE (+4 more)

### Community 54 - "make-map.ts"
Cohesion: 0.17
Nodes (7): png(), sizes, tiles, tx0, tx1, ty0, ty1

### Community 55 - "NotificationsPanel.tsx"
Cohesion: 0.27
Nodes (12): removeDeviceAction(), testPushAction(), updateDevicePrefsAction(), Device, GROUPS, InstallSteps(), NotificationsPanel(), PushControls() (+4 more)

### Community 56 - "(panel)/layout.tsx"
Cohesion: 0.32
Nodes (10): PanelLayout(), InstallBanner(), noop(), readDismissed(), AppBadge(), ToastProvider(), IconClose(), IconShare() (+2 more)

### Community 57 - "GuestBookingSection.tsx"
Cohesion: 0.33
Nodes (6): cancelMyBooking(), GuestBookingPage(), metadata, GuestBookingSection(), birthdayDatesFor(), guestCanManage()

### Community 58 - "AdminNav.tsx"
Cohesion: 0.39
Nodes (7): logoutAction(), AdminNav(), Count(), ITEMS, IconBug(), IconHome(), IconLogout()

## Knowledge Gaps
- **14 isolated node(s):** `react-dom`, `@tailwindcss/postcss`, `@types/node`, `@types/qrcode`, `@types/react` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 290 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Emblem`, `pwa.ts`, `CookieConsent.tsx`, `README - Prometeo Fine Dining sito web`, `BookingWizard.tsx`, `package.json`, `gestore-prometeo-2026/actions.ts`, `PromotionsManager.tsx`, `logError`, `MenuPages.tsx`, `events.ts`, `prenota/actions.ts`, `auguri/[code]/page.tsx`, `MenuView.tsx`, `pwa.tsx`, `(site)/page.tsx`, `clienti/page.tsx`, `NotificationsPanel.tsx`, `(panel)/layout.tsx`, `GuestBookingSection.tsx`, `AdminNav.tsx`?**
  _High betweenness centrality (0.183) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `BookingWizard()` (e.g. with `IconCalendar()` and `IconClock()`) actually correct?**
  _`BookingWizard()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `react-dom`, `@tailwindcss/postcss`, `@types/node` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11290322580645161 - nodes in this community are weakly interconnected._
- **Should `README - Prometeo Fine Dining sito web` be split into smaller, more focused modules?**
  _Cohesion score 0.055135135135135134 - nodes in this community are weakly interconnected._
- **Should `BookingWizard.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.062186855290303565 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._