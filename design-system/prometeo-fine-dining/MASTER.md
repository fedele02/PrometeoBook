# Design System — Prometeo Fine Dining (MASTER)

> Generated with UI UX Pro Max (`search.py --design-system --persist`) and then adapted to the
> restaurant's real brand. When a page file exists in `pages/`, its rules override this one.
> Tokens live in `src/app/globals.css` (`@theme`).

## Direction

Taken from the restaurant's own material (sign, printed menu, Facebook posts):
black, the gold of the logo, Trajan-style capitals, white sans-serif text, thin rules ending in a flame.
**Mobile first**: every decision is checked first at 320–430 px wide.

Kept from the skill: dark + gold palette, *Horizontal Scroll Journey* for the dishes, touch/accessibility rules.
Rejected from the skill (and why):
- *Liquid Glass* style → the skill itself flags poor performance and text contrast; looks generic.
- Playfair Display SC + Karla → the logo is a Trajan-like capital: Cinzel matches it, Hanken Grotesk matches the sans of their posts.
- Light background → the brand is black; light paper only on the booking page, where legibility wins.

## Color tokens

| Role | Token | Hex | Notes |
|---|---|---|---|
| Background | `ink` | `#0b0b0b` | main sections |
| Surface | `ink-2` | `#141413` | alternate sections, sheets |
| Surface 2 | `ink-3` | `#1d1c1a` | hover / admin |
| Text | `cream` | `#f2ede4` | 18.4:1 on ink |
| Muted text | `cream/70` | — | ≥ 9:1 on ink |
| Accent / CTA | `gold` | `#c8a55a` | 8.9:1 on ink · logo, prices, primary buttons |
| Gold on light | `gold-deep` | `#94742e` | only large text / decoration on paper |
| Booking surface | `paper` | `#f4efe6` | table linen, booking page only |
| Error | `ember` | `#e0763a` | also “da confermare” in the staff app |
| Success | `ok` | `#6fbf8b` | confirmed bookings, success notices; discounts in the staff app (on ink) |
| Discount on light | `ok-deep` | `#2b6e44` | “−20%” badges and promo callout on paper/white (5.3:1 on paper) |
| Chat | `chat` | `#1f2c24` | WhatsApp message preview (staff app) |

Rules: no gradients as decoration (only photo scrims); gold never used for long body text;
no light/dark jumps between consecutive home sections — alternate `ink` / `ink-2` instead.

## Typography

| Use | Font | Size (mobile → desktop) |
|---|---|---|
| Display caps | Cinzel 400/500, uppercase, tracking .06em | 40 → 72 px |
| Quote / tagline | Cormorant Garamond italic | 28–34 → 56 px |
| Body | Hanken Grotesk 400/600 | 17 px, line-height 1.6 |
| Labels | Hanken 600 uppercase, tracking .22em | 12 px |

Body text never below 16 px on mobile; line length ≤ 70 characters.

## Spacing

8 px grid. Section padding 80 px mobile / 144 px desktop. Page gutter 24 px mobile / 40 px desktop.

## Components

- **Button**: rectangular (radius 2 px), min-height 52 px, uppercase 13 px tracking .18em.
  `btn-gold` primary (one per view), `btn-line` secondary, `link-arrow` tertiary. Pressed: opacity .85.
- **Navbar**: transparent over the hero photo, `ink/90 + blur` when scrolled; **no border, no gradient band**.
  "Is there a hero photo?" comes from CSS (`body:has([data-hero])`), never from the pathname:
  a page that opens on a full-screen photo marks that section with `data-hero`.
- **Mobile bar**: Chiama + Prenota, fixed bottom with safe-area, appears after the hero (same `data-hero` rule).
- **Photos**: square corners, captions on a bottom scrim; hover zoom ≤ 1.03 inside an overflow mask (no layout shift).
- **Map** (“Dove siamo”): static dark OpenStreetMap image served by the site (`npm run assets:map`), gold pin drawn in the centre,
  the whole picture links to Google Maps with a `btn-dark` “Apri in Google Maps” on a bottom scrim. Never a Google iframe (third-party cookies).
- **Cookie banner** (only with a Google tag ID): `ink` panel, full width at the bottom on phones, 28rem card bottom-right on desktop; 15 px text with Informativa and Personalizza inline, a bordered 44 px X top right,
  then Rifiuta and Accetta as two equal `btn-line` (44 px high) in two columns: never a gold Accept, refusing weighs the same. Personalizza expands two unticked checkboxes and “Salva le scelte”. Not a modal.
  Phones (`globals.css`, `--cookie-banner-h`): sits above the mobile bar when the bar shows, the hero text moves up so its CTA stays visible, the page gains bottom padding, invisible while typing in a form field. Fade + 16 px slide, 250 ms. Reopened from “Preferenze cookie” in the footer.
- **Legal pages** (`/privacy`, `/cookie`, also under `/en`): 42rem reading column on `ink`, gold label, Cinzel title, IT · EN switch left-aligned under the title; cookies as a list with hairline separators (name in `code`, purpose, muted duration), never a wide table.
- **Callout** (from their posts): 1 px left rule, bold title, one line of text.
- **Sheet / modal**: bottom sheet on phones, drag only from the handle.
- **Promotion (site)**: “−20%” (real minus sign) in `ok-deep`, 12 px bold, under the day number in the calendar and under the time in the slots
  (`gold-light` when the choice is selected). Callout with `ok-deep` left rule on `paper` + tag icon: title “−20% · Name”, then hours and the
  restaurant's conditions; shown before choosing a time (only promotions that win at least one time) and before confirming.
- **Phone field** (`PhoneInput`, site and staff app): one `.input` box split by a hairline (`ink/15` on paper, `white/15` dark):
  left the 21×14 SVG flag (hairline edge, never emoji: Windows shows letters) + “+39” + chevron, with an invisible native `select` on top
  (phones open their own picker; country names in their own language, “Altro paese · Other country” = globe, code typed by hand);
  right the number. Default Italia +39; typing or pasting “+44…” picks the country. Saved as “+44 7911 123456” (trunk 0 dropped outside Italy).
- **Booking submit while waiting** (new phone number, up to 20 s): the `btn-dark` button keeps its size, switches to sentence case
  (`normal-case tracking-normal`, 16 px, `leading-snug`) with a 20 px `gold` spinner (`motion-reduce`: still) and the text changes after 2.5 s;
  the muted line under it becomes “Attendi qualche secondo, non chiudere la pagina.” (`aria-live`).
- **Phone error popup** (`PhoneDialog` in `BookingWizard.tsx`): `alertdialog` z 70 on `black/70`, `paper` card max 28rem with a 4 px `ember` top rule,
  44 px close X, bold 1.35rem title, body text, full-width `btn-dark` “Correggi il numero”; below a 1 px `ink/15` rule, “Il numero è giusto ma non usi WhatsApp?…”
  and, on phones, a full-width `btn-line` “Chiama il ristorante” with the phone icon (`tel:`); on tablets/computers a 1.15rem line “Chiama al numero <b>…</b>”.
  Esc / backdrop / X close it; focus goes to the button on open and to the phone number in the same tap that closes it (so iOS opens the keyboard).
  The overlay scrolls (`overflow-y-auto`, card `m-auto`) so short landscape phones reach every button; padding respects the safe areas. The phone field stays red (`ember`).
- **Birthday (site)**: optional `fieldset` “Il tuo compleanno” (gift icon) after the notes: Giorno select (6.5rem) + Mese select, stacked below 360 px;
  its own consent box (same style as the privacy box, never pre-ticked).
- **Birthday link page** (`/auguri/<code>`): gift icon in `gold-deep`, Cinzel title “Buon compleanno, Nome”; the same booking wizard with
  the day step as 2-column date chips (“il tuo compleanno” under the birthday; a closed birthday stays in the grid, disabled, labelled “chiuso”, with a line above explaining it), no promo badges or promo callouts, phone read-only,
  and a callout with `gold-deep` left rule: “La tua offerta di compleanno”, the offer and its full terms (days, one booking, availability and confirmation, ID, not combinable, no cash). Under the title, one muted line with the offer and its days.
  Staff app: `BirthdayChip` (“Compleanno”, `gold/15`) in the row and `BirthdayLine` (offer + “prima verificare un documento”) when open.

- **Event poster** (`src/components/event/`): the poster is the content, never cropped. Banner above the menu: poster thumbnail (9.5–16 rem) beside label, title, details and two buttons (`btn-gold` “Ingrandisci”, `btn-line` “Prenota”), 1 px `gold/30` border on `ink-2`. Popup (z 65): the poster at its own ratio, close X 44 px, same two buttons; once per visit, home only, after the cookie choice. Zoom view (z 70): full screen on `black/95`, 1× fits the whole poster, pinch / double tap / +− (up to 5×) / drag; every poster carries a “Tocca per ingrandire” pill so the zoom is discoverable. Top bar: on the event's days the gold announcement bar shows title · details — underlined “Guarda la locandina” and reopens the popup on any page (a manual announcement takes the bar instead). Below 400 px the menu banner uses a 7 rem thumbnail, smaller title and no zoom icon on the button, so words never split. Visibility is checked in the browser with the Rome date (pages are cached).
- **Multiple events** (`src/components/event/`, `src/components/booking/EventBits.tsx`): the home has an event **hero** just below the cover photo (poster, title, evening, service, price, countdown, “Scopri il menù” + “Prenota il tuo posto”); with 2+ events it is a scroll-snap strip with arrows and indicators (44 px tap targets, width transition on the indicator, instant scroll under `prefers-reduced-motion`). The top bar rotates every 5 s between events (paused on hover/focus, still under reduced motion). Compact event card on `/menu` when 2+ events. `/eventi/<slug>`: poster with zoom, evenings, service, price, written menu, and on phones a fixed bottom booking bar that replaces the site's MobileBar (same `data-mobile-bar` so the cookie banner still sits above). “Posti limitati” badge: gold border, only when a cover limit is set. In the booking calendar an event day has a `gold-deep` border, a dot and the word “Evento” (not colour alone); a “solo menù” day opens an animated callout (left rule `gold-deep`) with the event card and the buttons “Vedi evento del giorno” / “Prenota il menù”.
- **Caparra (site)** (`src/components/booking/DepositBits.tsx`, texts in `src/lib/deposit.ts`):
  - **Wizard, last step.** Required *Email* field after the phone, and a phone hint saying the number is not verified. Then the `DepositSummary` callout: `gold-deep` 2 px left rule on `paper`, 1.1rem title “Caparra confirmatoria”, then a hairline list of rows. “Menù … × N = …” is muted; “Caparra da pagare ora (30%)” is bold with a 1.2rem bold amount; “Da pagare al ristorante” follows. Every condition is a full-size line with a 6 px `gold-deep` dot, never small print. The English version sits a tap away in a `<details>` “› In English · Confirmation deposit” (44 px, `lang="en"`). The mandatory box keeps the consent style: Italian in 600, English below in `ink/65`, then the privacy box. The button reads “Paga la caparra di 30 € e conferma”, and the muted line under it says “Paghi su Stripe… I posti restano tenuti per 30 minuti.” While opening Stripe it shows the spinner and “Apro la pagina di pagamento sicura…”. Amounts are written “30 €” with a non-breaking space, so the € never wraps alone.
  - **Event with a caparra and Stripe off.** The wizard shows the event card and a phone panel “Per questo evento si prenota per telefono” with `btn-dark` Chiama and `btn-line` “Prenota un tavolo normale”.
  - **Event page.** Under the details: a `gold` 2 px left rule, gold label “Caparra confirmatoria / Confirmation deposit”, one paragraph per language page, plus the phone line when payments are off.
  - **Guest page.** A payment status pill (“In attesa di pagamento”, `gold-deep` dot). After paying: an `ok` callout “Pagamento riuscito…” with its English line, a “Caparra · 30 € pagata” row, and `DepositSummary` with the label “Caparra pagata”. Waiting: a `gold-deep` callout “Pagamento non completato.” / “Manca il pagamento della caparra.”, the hold time in both languages, `btn-dark` “Paga la caparra di 30 €” and `btn-line` “Annulla la prenotazione”. Cancel dialog: a 2 px rule, `ok` when the caparra will be refunded and `ember` when it will be kept, with the English line below.
- **Caparra (staff app)** (`DepositLine.tsx`, `PaidCancel.tsx`, `DepositFields.tsx`, `EventCancel.tsx`):
  - **Booking rows.** The `DepositChip` is `ok/15` for paid and `white/8` for refunded or retained. When the row is open, the `DepositLine` reads “Caparra 30 € pagata · da incassare in sala 70 € · rimborsabile fino a …”.
  - **Guests still paying.** A dashed, faded box “Stanno pagando la caparra · N” under the timeline, with “scade alle HH:MM”. They are never in the covers or the requests.
  - **Paid cancel.** The choice opens in place with two option cards, “Annulla e rimborsa la caparra (X €)” and “Annulla e trattieni la caparra”. The card the rules suggest gets a `gold/60` border on `gold/10`. A second step follows with “Sì, annulla e …” in `ember`.
  - **Event form.** A “Caparra online” block after price and seats: two number fields bottom-aligned in two columns, a live “Esempio:” callout on `gold/10`, and `ember/15` warnings when there is no price or Stripe is off.
  - **Event card.** A 2×2 grid of stat tiles: Pagate · Coperti · Caparre incassate · Da incassare in sala. Below it, the `ember` text button “Annulla la serata e rimborsa tutte le caparre”. It opens a `Modal` with the choice of evening, a summary, a required “Ho capito” box and an `ember` confirm button.
- **Booking terms and the phone check (site)**
  - **Terms pages** (`/condizioni-prenotazione`, `/en/booking-terms`, `TermsNotice.tsx`): same reading column as the privacy page, with version and "in vigore dal", the IT · EN switch and a `btn-line` "Stampa".
  - **Wizard, caparra events**: two consent boxes, terms with link and specific approval, then the privacy box. Under the caparra summary, the withdrawal line.
  - **Phone popup** (`PhoneConfirmDialog`): same frame as the phone error popup (portal on `document.body`, so it covers the header and gold bar). It has a 4 px `gold-deep` top rule and shows the number large (1.6rem). The primary is a `btn-dark` "Sì, è corretto · Vai al pagamento"; the secondary `btn-line` "Modifica" returns focus to the phone field. English lines are smaller under each Italian one.
  - **Guest page**: the refund-deadline banner is `ok` before the deadline, `gold` on the last day and `ember` after it. The moved-evening card has a `gold-deep` border with a dark "Accetto la nuova data" and a line "Preferisco il rimborso", which confirms in place; English is in `<details>`. A small "Condizioni accettate il … · versione …" line links to the terms.
- **Participants and moving an evening (staff app)**
  - **`/locale/eventi/[id]`**: one section per evening, with 2×2 stat tiles (prenotazioni, coperti, caparre incassate, posti liberi) and booking cards that expand to show contacts, caparra, WhatsApp log and the read-only "Registro delle accettazioni" (mono, scrolling). At the bottom, a box "Sulla serata intera" with gold "Sposta la serata" and ember "Annulla la serata". "Stampa elenco" prints a black-on-white table.
  - **Wizard** (`EveningChange.tsx`, Modal): "Passo N di 3" with a 3-segment gold progress bar.
    1. Sposta / Annulla as radio cards.
    2. Reason (Forza maggiore / Scelta del ristorante) as radio cards, the guest text with a 100-character counter, and a message preview on `chat`.
    3. Summary in a gold (move) or ember (cancel) box, a required "Ho capito" box, then confirm.
  - **Change chips** ("Spostata: …", "Annullata dal ristorante") sit beside the caparra chip.

## Staff app “Prometeo Gestione” (`/gestore-prometeo-2026`)

Approved in Penpot as the **A+B hybrid** (layout and type of direction A, chart by time and evening timeline of B,
the refusal opening inside the card as in B). Same dark + gold tokens as the site.

- **Shell**: phone top bar (logo + PROMETEO wordmark, bell → *Notifiche e app*) and 5 bottom tabs
  (Prenotazioni · Richieste · Clienti · Menu · Locale), equal columns, active tab = gold pill behind the icon,
  ember counter on *Richieste*. Safe areas on all four sides (`env(safe-area-inset-*)`). Desktop: sidebar.
- **Tab change**: instant — `(panel)/loading.tsx` shows pulsing `white/6` placeholders (title, subtitle, three cards; pulse only with motion allowed) while the page loads.
- **Section labels**: Hanken 700, 11 px, uppercase, tracking .22em, gold (ember for “da confermare”).
- **Day strip**: only days with bookings, 56×76 chips radius 12, selected = gold fill; ember badge = requests; “Altri” opens the date picker.
- **Covers card**: big number 40 px + “su {max per servizio} · N tavoli”, number turns ember from 80 % of the service limit; “in attesa” on the right; bars per bookable time scaled to the busiest time (gold, information only).
- **Party size (site)**: 1–8 square choices, then “Più persone” box — label on its own line, row of − (48 px) · typed number (48 px, Hanken 600 24 px, no spinner) · + (48 px) · dark “Ok” pushed right; up to the service's max covers (no “call us” cap).
- **Booking summary (site)**: confirmed at once = `ok` pill “Confermata”, title “Prenotazione confermata”, note box with `ok` left border; request = `ember` pill “In attesa di conferma” as before. A full service replaces its time grid with a `paper` box “Siamo spiacenti, siamo al completo per il pranzo/la cena”.
- **Request card**: radius 16, gold border when it is the newest, ember otherwise. Accetta (gold) · Rifiuta (ember outline) · call (square).
  Below 360 px the tick icon is hidden and letter spacing tightens so the three buttons always fit.
  *Rifiuta* opens in place: Cinzel question, radio reasons, WhatsApp preview on `chat` (#1f2c24), Indietro + “Rifiuta e invia” (ember).
- **Timeline “In sala”**: time column, rail with gold dots (ember = da confermare), rows expand for details and actions.
- **Automatic WhatsApp (YCloud)**: request card adds a one-line note “il cliente riceve la risposta su WhatsApp in automatico”;
  the refusal preview is read-only on `chat` (approved text). A message that did not go out turns the card ember with
  “WhatsApp non inviato” + gold “Invia a mano” (prefilled) and “Fatto”. In the timeline the open row lists the messages
  with status (in invio · inviato ✓ · consegnato ✓✓ · letto ✓✓ in `ok` · non inviato in `ember` + “Invia a mano”);
  a closed row shows an ember “WhatsApp non inviato” chip.
- **Log errori** (developer only, e-mail starting with “debiasi”): bug icon — desktop sidebar under *Notifiche e app*,
  phone top bar as a second round 44 px button left of the bell (never a sixth bottom tab). Entries are `<details>` cards
  (radius 8, gold border when open): source pill (server errors `ember/20`, browser `gold/15`, handled `white/8`), time,
  path in mono 12 px, message in 600; open = hint, key/value details in mono, stack in a scrolling `black/30` block.
  Filter chips by source; “Errore di prova” and “Svuota” (asks Sì/No in place) as line buttons.
- **Promozioni** (`/locale/promozioni`, sub-page of Locale: link card on top of Locale, indented sidebar link on desktop, never a bottom tab):
  month overview (best discount per day on `ok/15` cells), list cards (percent block `ok/15` 56×64, state pill In corso `ok` · In programma `gold` ·
  Scaduta/Spenta `white/6`, toggle, Modifica + trash asking Sì/No in place), editor card with gold border: percent chips + custom value,
  range calendar (first tap = start, second = end, gold edges, `gold/20` inside), weekday chips, “Tutto il giorno / Solo in certi orari”,
  conditions, preview of the guest's callout on paper. Birthday card: toggle, offer IT/EN, days before, message preview on `chat`.
  Staff rows show a `PromoChip` (“−20%”, `ok/15`) and, open, a `PromoLine` with name and conditions.
- **Notifications**: no buttons, title “Evento · Nome”, body with guests/day/time; past visits never appear in notifications, only in the app.
- **Site icon** (browser tab, Google results): `src/app/icon.svg`, gold emblem on an ink rounded square; PNG/ICO versions and the 512 px
  `public/logo.png` are generated from it (`npm run assets:favicon`).
- **App icon**: logo + “GESTIONE” in Cinzel on ink, full bleed (iOS/Android apply their own mask); maskable variant inside the 80 % safe zone;
  monochrome badge for the Android status bar; black launch screens for iPhone. Source: Penpot export in `design/app-icon/`.

- **Language switch** (`LangSwitch`, menu pages): “IT · EN” centred under the subtitle, `label` 0.72rem, active gold with a 1 px gold underline,
  inactive `cream/55`, middle dot `cream/30`; links ≥ 44 px tall. Italian at the root, English under `/en`.
- **Menu translations** (Menu page, card above the categories): Cinzel title “Traduzione inglese”, one line “N di M testi tradotti · X da tradurre (ember) · Y da rivedere (gold-light)”,
  a 4 px gold progress bar, `btn-line` Esporta + `btn-gold` Importa (full width side by side on phones). Dish/category rows: `EN` pill 10 px
  (struck through, `white/15` border = missing; `EN ↻` gold = Italian changed). Export sheet: radio cards only when part is translated,
  three numbered steps (gold ring numbers) with the phrase for the AI and Copia. Import preview: sections “Da confermare” (cards with `gold/35` border,
  each warning on a 2 px gold left rule, unchecked) then “Pronte” (checked, Modifica opens the fields) then “Ignorate” (muted list);
  IT left muted, EN right, stacked on phones; square gold checkbox; footer button “Salva N traduzioni” + gold-light line for unconfirmed rows.
  Dish/category modal: collapsible “Inglese” block with status on the right; when outdated, gold-rule note with “conferma che va bene così”.
  Buttons: Controlla (full row on phones), Esporta, Importa; then a text link “Apri il menu in inglese sul sito →”. Review sheet (“Controlla”):
  pill filters Tutto / Da tradurre / Da rivedere with counts; per category a heading row, then one card per dish: status label (ember = missing,
  gold-light = outdated), Italian muted on the left, English on the right after a gold rule (stacked on phones), “Modifica” opens the editor.

## Motion (Motion library)

Fade + slide-up 16 px, 600 ms, ease-out-expo, once per element; stagger 80 ms in lists.
Hover/press 150–300 ms. `MotionConfig reducedMotion="user"` everywhere. No parallax, no particles.

## Pre-delivery checklist

- [ ] 320, 360, 375, 390, 412, 430 px + landscape, 768, 1024, 1440: no horizontal scroll
- [ ] Touch targets ≥ 44×44 px, ≥ 8 px apart; `touch-action: manipulation`
- [ ] Contrast ≥ 4.5:1 for text; visible focus rings
- [ ] Images: WebP/AVIF via next/image, `sizes` set, hero `priority`
- [ ] No console errors; Lighthouse mobile ≥ 90 (performance, accessibility, best practices, SEO)
- [ ] No invented content: every text, price and review has a source (see README)
