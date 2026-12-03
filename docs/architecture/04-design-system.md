# Design System — Kantong Ajaib

**Status:** Partially decided (Decision #95, 2026-12-01); detailed values marked `(assumed, confirm)`

Source: six third-party UI references the owner collected (not redistributed in this repository). What is taken from the references is the **structure and hierarchy**, not the style: the references use gradients, frosted glass, and uniform cards, which are exactly what make a look generic. The owner does not want an "AI slop" look.

## 1. Principles

- **History is the core function**: the log and summaries are easy to open and read (#52, #43).
- **Clear markers for special states**: Savings Pocket loan (three aligned figures, #73), the "not from allotment" extra token, the "backdated" note with its original date, cover between pockets (#3, #33, #42, #54).
- **A smooth SPA** that feels like an app.
- **Color belongs on the data, not on the frame.** One accent for the main action and main data; green and red only for meaning (income/expense, good/bad).
- **Style follows the references (#96)**: a subtle gradient only on the accent (buttons, brand, highlight panels), colored highlight cards, large radius (20), soft shadows on cards. No frosted glass and no glow. Surfaces are separated by tone differences.
- **Numbers are typography**: large numbers without icons in colored circles; tabular figures; amounts right-aligned.
- **Product vocabulary** (pocket, token, shortfall, close period), not generic terms ("Items", "Records").
- **Honest states**: zero shows as zero, empty data shows as a dash, an empty section still has a frame.
- Fast daily actions (choosing a need, entering an amount, saving) `(assumed, confirm)`.

## 2. Layout

- Mobile-first; on wide screens it becomes a navigation rail on the left with content at most 720px wide `(assumed, confirm)`.
- Navigation: a bottom bar on phones (only destinations that already exist), a side rail on desktop. The quick-action "+" button in the middle of the bottom bar follows once transaction recording exists.
- Screens already mentioned by decisions: the main screen (leftover tokens), pocket list, per-pocket history, log list with filters, monthly allotment (draft), Close period, notifications, settings. The layout of screens other than login and settings: not yet decided.

## 3. Visual Tokens `(assumed, confirm)`

Implemented in `frontend/src/styles/tokens.css`. The theme follows the system and can be switched manually (light, dark, auto).

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#F4F5FB` | `#0E0F1A` |
| Surface (card) | `#FFFFFF` | `#171829` |
| Surface 2 (fields, chips) | `#F1F2F9` | `#20223A` |
| Text | `#14152B` | `#ECEDF8` |
| Secondary text | `#565A78` | `#A3A6C2` |
| Subtle line | `#ECEEF6` | `#2A2C47` |
| Accent (buttons, main data) | `#4B4FD8` | `#6C70F0` |
| Income / good | `#12805C` | `#3FBF94` |
| Expense / bad | `#C23A3A` | `#F07A7A` |
| Warning | `#9A5B06` | `#E0A94A` |

- **Typography** (all in tokens.css, no sizes/weights outside the tokens): Poppins (default), loaded locally. Users can change the font (10 choices) in Settings > Appearance (Decision #97).
  - Sizes (`--fs-*`, rem): xs 11, s 12.5, m 14 (body and field values), l 17, xl 24, xxl 30. Special roles through `--type-*` (page, section, row, note, amount, balance, label, field, button, nav, link, brand, crumb).
  - Weights (`--fw-*`): regular 400, medium 500, semibold 600, bold 700, extrabold 800 (only balance figures and the monogram). No raw weight numbers in CSS; values inside fields and computed results use regular/medium, not bold.
  - Line height: `--lh-body` 1.45 for body text, `--lh-tight` 1.15 for numbers and large headings. Letter spacing: `--ls-snug` -0.01em for headings, `--ls-tight` -0.02em for large numbers.
  - Numbers use `tabular-nums`; headings use `text-wrap: balance`.
- **Spacing** (`--sp-1..7`, follows `--dens`): 4, 8, 10, 14, 20, 28, 48. Structural sizes: `--size-*`, `--icon-tile`, `--icon-glyph`.
- **Shape**: `--r-card` 16 for cards, `--r-ctl` 12 for controls, `--r-md` 14, `--r-lg` 20 for highlight panels, `--r-sheet` 24, `--r-pill` for chips. One decision, used everywhere.
- **Layers (z-index)**: `--z-fab` 5, `--z-topbar` 6, `--z-nav` 7, `--z-sheet` 50, `--z-toast` 60, `--z-picker` 70. Raw z-index numbers are forbidden (except 1 for content inside ornaments).
- **Motion and lines**: durations use --dur-* and easing --ease/--ease-out; line thickness uses --bw-hair/--bw-thick/--bw-fab, the focus ring uses --ring-w. Raw seconds/milliseconds or px in index.css are forbidden (except 1px for screen-reader-only text).
- **Touch**: minimum target 44px.
- **Thumb zone**: controls touched while typing or choosing (search field, close button, the sheet's main action) go at the bottom, not the top. Searchable picker: list on top, search field and close button at the bottom; full height up to the top while the search field has not been tapped, then following the content and sticking above the keyboard when the keyboard is open.
- **Icons**: the set is the shared `Icon` component; need icons and colors are chosen per need (#38).

## 4. Core Components

Built in `frontend/src/components/` (mainly `ui.tsx`) and `frontend/src/app/Shell.tsx`: the app shell (bottom navigation/rail), card, buttons (primary, secondary), form fields with label and error message, theme switcher, `Icon`, `Toast`, `Skeletons`, `LanguageSwitch`, `PullToRefresh`. Other components (pocket card, log list, order-suggestion dialog) are built when their module is worked on. External component libraries: not used `(assumed, confirm)`.

## 5. Accessibility and Language

- Interface languages: Indonesian and English (user-selectable; see [01-architecture-overview.md](01-architecture-overview.md) section 8). All UI text comes from the catalogs in `frontend/src/i18n/locales/`, never hard-coded in components.
- Text contrast at least 4.5:1 in both themes; focus is visible; all controls are keyboard-operable; `prefers-reduced-motion` is respected.

## 6. Not Yet Decided

- The layout of screens other than login and settings; the icon set; the color palette for needs.
- The chart library is decided (Chart.js, #91) but the chart style is not.
- Display behavior when offline (online-first SPA, see ADR-001).

## User Appearance Preferences (#97) — temporarily removed (#101)

**Current status: not active.** There is no dark theme, font choice, size, density, radius, accent, or motion option in the code; the UI is static light with Poppins. The table below is a design to be revived, not the current reality. Exception: `prefers-reduced-motion` is still respected through CSS.

Design: stored in localStorage (`kantong-appearance`; theme in `kantong-theme`), applied as `data-*` attributes on `<html>` that override the tokens in tokens.css. No attribute = default value.

| Attribute | Options (default in bold) | Tokens changed |
|---|---|---|
| data-theme | **auto**, light, dark | palette |
| data-font | **poppins**, outfit, jakarta, dmsans, inter, manrope, lexend, nunito, atkinson, system | `--font` |
| data-size | small, **normal**, large, extra-large | root font-size (all sizes use rem) |
| data-density | compact, **normal**, relaxed | `--dens` (the `--sp-*` scale) |
| data-radius | sharp, **normal**, round | `--r-card`, `--r-ctl` |
| data-accent | **indigo**, blue, purple, green, teal, pink | `--hue`/`--chroma` derive `--accent`, `--grad` |
| data-motion | **normal**, reduced | disables transitions and animations |

> **Note (#101):** the appearance options (#97) were temporarily removed; the UI is static (light, Poppins) until the similarity to the references is reached.


> #102: the typography hierarchy and icon sizes are in the tokens --type-* / --icon-* (tokens.css). Pages other than Home use a breadcrumb in the topbar.


## 7. UI/UX Rules Already Decided (#124)

These are the owner's decisions and apply to ALL pages. Follow them without needing a reminder. If you want to deviate, ask first.

### Tokens and consistency
- All colors, spacing, radii, font sizes, font weights, shadows, and z-indexes go through tokens (`tokens.css`). Hex values may exist only in `tokens.css`. Literal values are only for structure (1px lines, switch knob inset, grid column widths, animation offsets, dynamic bar widths).
- One style per role: do not create a new variant when one already exists (`.btn`, `.btn.soft`, `.chip`, `.row`, `.trx`, `.detail`, `.section-group`).
- Action text on main cards is medium-sized and unobtrusive; the button represents the action, not the text.

### Buttons
- A button must look like a button: little text, with a shape. The "underlined text" style for actions is forbidden. Secondary actions use `.btn.soft` (white, shadow, accent text, a chevron icon when it leads to another page).
- Link-styled buttons (`a.btn`) have no underline and are center-aligned.
- A disabled secondary button: reduced opacity, no shadow.

### Rows, cards, and links
- Every card/row that has a related page must be clickable (`Link`) so pages are connected to each other; provide a detail page when text is truncated.
- Single-line rows: left text truncated with an ellipsis, the right number does not shrink (#121). A title may wrap only when it is inside `.row-main`.
- Do not pile many decorative elements on one row (title, amount + percent, bar are enough). Small markers such as "Default loan" use an icon (`Icon name="loan"`) next to the title, not a text chip. Text chips only on the detail page.
- The main (hero) card on a detail page has no progress bar; percent/target is just text.
- Savings row: title, then amount + percent, then the bar (only if there is a target).

### Margins and tidiness
- Consistent spacing between sections (`--sp-*`); a "back" breadcrumb in the topbar for pages other than Home.
- Test at about 360px width. No cramped text, overlap, or truncation without an ellipsis.
- Pagination: the Next/Previous buttons scroll to the top of the page.
- The History filter is kept in the URL (`?q`, `?type`, `?month`, `?need_id`) so it can be linked.

### Skeleton and animation
- A skeleton must follow the shape of the real content (number of columns, icons, buttons, thickness). If the page already shows the real title/section, the skeleton must NOT include its own title/section (avoid a double skeleton). A title that depends on data (e.g. "N needs") uses neutral text while loading.
- Every new page must have its own skeleton; every layout change must adjust its skeleton.
- Staggered animation delay (`.stagger`) is limited to 6 steps at most so lower rows do not look transparent. Animated elements must not cover the navbar (`.nav` z-index 7, `.topbar` 6, FAB 5).
- All animation is turned off under `prefers-reduced-motion`.

### Fields (#126)
- Floating label: centered when empty, moves up and shrinks to the top left on focus or when filled (always-filled fields such as date, select, and the Rp prefix sit directly on top). Avoid a duplicate label inside a sheet with the same title where possible.
- The typed value uses --fs-m regular, not large/bold. Focus: accent border + soft ring; error: red border/ring + red message below the field, no icon (#166); disabled: dimmed.
- A select always opens as a choice sheet (SelectField/PickerSheet) with the same style: a floating card over a scrim, close button in the thumb zone. The search field only appears when there are more than 7 options; a short list is sized to its content. Numeric choices such as a date use the sheet prop without search.
- Search fields (`type=search`) have a clear button.

### How to check (required before declaring done)
- Open in the browser at about 360px width and look at a screenshot; check skeletons by holding the fetch and then pushState to that route.
- `npx tsc -b` is clean and `npx vitest run` passes.
- Also test extreme scenarios (200+ character text, words without spaces, very large/small amounts, 600+ records, empty data, 320-360px width, large font size, dark theme, network failure, invalid URL id, double click); the full list S1-S18 is in docs/development/ui-compliance-checklist.md section 1b.
- Report only what is actually seen or tested.

### Page states (#125)
- Empty: `EmptyState` (icon, one sentence, action; `compact` inside a section). Failed to load: `ErrorState` with a *Try again* button. Do not use just `hint` text. An empty filter result uses a dedicated message + *Reset filters*.
- One page = one skeleton: hold the skeleton until ALL queries that form the layout are done (avoid skeleton A then skeleton B, or empty sections that fill in later). Do not use a generic frame before the page's own frame, and do not lazy-load pages that have their own skeleton.
- Navigating to a page always starts at the very top (`Shell`: scroll to 0 when `pathname` changes); the pager buttons also scroll to the top.
- There is only one pull-to-refresh, in `Shell` (`PullToRefresh`), applying to all pages; it respects `prefers-reduced-motion`.
- History: active filters are kept in the URL and shown as removable chips + *Reset* (chips use `.chip-btn.removable`, gray `--icon-glyph` icon).
- Transaction detail: *Share* (Web Share, copy fallback) and *Cancel*; there is no *Edit* because the log is append-only.

### Accessibility (#125)
- Round buttons (`.round`) have a touch area of at least `--touch-min` (44px) through `::after`; the global `:focus-visible` uses `--accent`.
- Icon-only buttons must have an `aria-label`.

### Long text (#127)
- Every user-supplied text (title, note, name) must be safe for 100+ characters and words without spaces: `overflow-wrap:anywhere`, `min-width:0` on flex/grid children (grids use `minmax(0,1fr)`), titles at most 2 lines with an ellipsis, amounts `white-space:nowrap`.
- Wide tables live inside `.rpt-scroll`; the name column is sticky on the left and may wrap. A chart legend with many series is truncated or hidden.
- Test with the StressSeeder before declaring a page tidy.

### Toggle / Switch (#128)
- One `Switch` component (`ui.tsx`) for all switches (Needs, Savings, Reports, Close period, token calculator). The knob is vertically centered and slides fully to the right edge; its size is derived from `--size-m`/`--size-xl`. Do not build your own switch.
- Switch text is short; a long hint is not repeated if the label already makes it clear.

### "Calculate tokens" modal and frequency reminder (#128)
- Frequency (e.g. daily, 3× a week) attaches to the **Allotment item** at tokenization, not to the Need, because the split can differ every month. It is set in the "Calculate tokens" modal (`TokenCalc`) through the "Make it a reminder" switch; the Times / Every / Unit fields are shared with the token calculation.
- Optional and purely informational: it does not affect balances or calculations. It is shown as a "n left / Used up" chip on the Token Pocket, a read-only row on the Need detail, and a hint in Record.
- Calculated results use medium weight, not semibold; short labels ("Times") so they are not truncated at 360px.

### Top page spacing (#128)
- The distance from the first content to the topbar = the `.shell-main` padding (14px), with no extra gap. The empty pull-to-refresh element (`.ptr`) is taken out of the grid flow when inactive so it does not take up a gap.

### Notifications (#130)
- A bell in the topbar with a number badge (.bell-count, danger color token); 60 s polling.
- List (/notifications): grouped per day (.notif-day, label Today/Yesterday/date) in one .notif-list card; a .notif-item row = icon per type (.tile-ic, tint --tint-warm + --bad when important), title (medium, semibold when unread) + body up to 2 lines, time at the top right + a .notif-dot (unread). Spacing is entirely tokens (--sp-2/3/4); money amounts appear only in the text.
- Settings (/settings/notifications): a Segmented Off / In app / App + email per group; a row per type opens a sheet (Mode, Important, Send time, Threshold %).
- The notification link /?record=1 opens the Record sheet.

### Back button (#131)
- Owner decision: the back button (.back-link) on sub pages shows the page the user came from, not a fixed parent. Example: going to Notifications from Allotment shows "‹ Allotment", from Home "‹ Home".
- Applies to every sub page that has a parent; the label comes from originLabel() in Shell.tsx. A new page that has a parent must be registered in backTarget() (fallback) and originLabel() (label).
- The fallback parent is used when there is no origin page (direct link, refresh) or the origin is another detail page (prevents going in circles).
- Spacing: the back button, header, and content use tokens (--sp-2/3), equal to other pages; no raw numbers.

### Color: neutral base, limited accents (#132)

- The base (background, cards, primary button) is neutral + purple. Other colors only when they carry meaning.
- Semantic: `--good` income, `--bad` expense/overdue, `--warn` warning. Do not use them for decoration.
- Token/needs icons: one of `--tok-1..6` (no green/red), chosen stably by `need_id % 6` through `tokenPalette`. The pastel background is derived by `tone()` (16% mix).
- Bottom navbar: rounded top corners `--r-card` (owner's choice).

### Content distance to the bottom bar
- All pages: the distance from the last content to the navigation bar is 76px (`.shell-main` padding-bottom `--sp-7` + `.shell` padding `--sp-6`), with no exceptions for pages with a FAB, so it is uniform and the FAB does not cover the last content.

### Page principle: brief on the parent, complete on the detail (#137)

- A card row that represents one data item: a single text only (name + amount on one line). A second line (small/chip) only when forced and the information must be on that card; the rest goes to the section heading or the detail page (#140).
- A wide secondary button (`btn wide soft`) below a card: a trailing chevron only for navigating to another page; actions without an icon; no leading icon; spacing above it `--sp-3` (#141).
- Reduce text: count information is represented by a round badge (`count-badge`); urgent conditions (e.g. an overdue bill) become an `alert-bar` at the top of Home that can be dismissed per browser session (#143).
- Owner decision: never force a page or card to become cramped. The alternative is to build a detail page.
- A parent page only shows important highlights (the main number, the 3 latest rows, one chart). All the content (tables, reasons, references, markers) is on the detail page.
- Every parent has a clear link to the detail ("See all", "See the detail table"); every detail is registered in backTarget() and originLabel() (Shell.tsx).
- Examples: Log -> /log/:id, Reports -> /reports/:section, History -> /history/:id.
- Links must be relevant: an entity goes to its entity page (need -> /needs/:id), not a filtered list.
- Repeated sizes must be tokens (--fld-h, --ctl-h, --chart-h, --deco-l/--deco-s, --nav-h); raw numbers only when the token does not exist yet, and then add the token.

### Additional complete rules (#138)

**Information priority and splitting pages**
- Priority order: (1) the main number/status in the hero, (2) the main action, (3) the 3-4 latest rows or 1 chart, (4) a "See all / See detail" link. Everything else moves to the detail page.
- Parent measure: a list of at most 4 rows (3 for the log), one chart, one summary section with at most 6 rows. More than that: cut it and link to the detail page.
- Wide tables, reasons/notes, references, technical markers, and long lists only on the detail page.
- One page, one purpose: if there are two purposes (e.g. a chart and a table), split into two pages.
- A detail page must: be registered in backTarget()/originLabel(), have a skeleton, and carry its state (filter, period) in the URL so it can be linked.

**Buttons**
- Hierarchy: primary (`.btn`, one per view), secondary (`.btn.soft`), danger (`--bad` tone, always with confirmation). A round icon button (`.round`) only for actions whose meaning is clear from the icon + the label below it.
- A button is always a single line, with short verb text ("Pay", "Transfer"), never wrapping; touch area at least `--touch-min`.

**Links (anchors)**
- Links inside text/detail use the accent color without a long underline; if the target is an entity with a long name, the text is truncated to 1-2 lines with an ellipsis (the target stays intact).
- The target must be relevant: an entity goes to its entity page (need -> `/needs/:id`, pocket -> `/pockets/...` or `/savings/:id`, transaction -> `/history/:id`), not a filtered list. A link that opens a filtered list is labeled "See ...".
- Notification links and shortcuts must point to existing routes; check when adding a route.

**Long text in the hero and detail**
- The hero title and the values in `dl.detail` are limited to 2 lines with an ellipsis; the full text is available in a detail section that may wrap. A long pocket/need name must not widen the hero.

**Layout tidiness**
- An odd item in a 2-column grid spans the full width (it does not hang alone).
- One section title must not be used twice on one page.
- Repeated spacing, radii, and sizes always go through tokens; if the token does not exist, add it first.

**Icons replace text on non-detail pages (#138)**
- When a text can be represented by an icon already familiar to users, use the icon on parent/non-detail pages to stay brief but still informative. Detail pages keep the full text.
- Icon requirements: (1) a universal meaning (bell = notification, clock = time, calendar = date/due date, arrow = direction/transfer, check = paid/done, exclamation = needs attention); (2) one icon, one meaning across the whole app; (3) taken from the same icon set (`Icon`), with size/stroke from tokens.
- A standalone icon must have an `aria-label` (or `title`) and a touch area of at least `--touch-min`; an icon with an ambiguous meaning still comes with short text.
- Do not rely on icons for critical information (amounts, danger status): put text or a semantic color beside it. Color is never the only indicator.
- Examples: row meta ("Bill · due 5 Dec") becomes a calendar icon + "5 Dec"; the log type label becomes an arrow/pocket icon; the "Paid" status becomes a check icon + color.

**Scroll position when navigating (#138)**
- A new page is always loaded from the very top (`Shell` calls `window.scrollTo(0, 0)` every time `pathname` changes).
- On going back (Back), restoring the previous scroll position or staying at the top are both accepted. What must not happen: stopping halfway down the new page.
- A change only in the query (filter, pager page) does not change `pathname`; the pager scrolls to the top itself.

**Typography: hierarchy, weight, and proportion (#138)**
- Not all text is bold. Bold only for what truly needs emphasis (the main number, section headings, important status). Regular text, labels, and meta use regular weight; one view uses at most 2-3 weights.
- Font size follows the information priority: the most important is largest/strongest, supporting text smaller and dimmer, meta smallest. The difference between levels must be clear; two elements of different priority must not look the same size and weight.
- Proportion is kept so the view does not feel forced: even if what is shown is already the most important, do not enlarge or embolden everything to "look important"; if everything is highlighted, nothing stands out.
- One view has one main focal point (usually the hero number), then the second level, then the supporting level.
- All of it must be based on design tokens: sizes from the `--fs-*` scale, weights from `--fw-*`, line height from `--lh-*`, text color from the ink tokens. Raw values (px/rem/weight numbers) in components are forbidden; if the scale is not enough, add a token first.

### Detail card, row spacing, row icons (#144)
- `.section-group > .detail` is a card: surface, `--r-card`, padding `--sp-4`, row spacing `--sp-4`; label on the left, value on the right on every row (no stacking). Token aliases: `--pad-detail`, `--gap-detail`.
- `.trx` card rows are spaced `--sp-2` (alias `--gap-list`); a Log row shows only the time on the second line.
- Icons replacing text on preference rows: `.row-icons` (`--icon-glyph`), always with `aria-label`.
- The Log stores `reason` (title, max 120) and `reason_detail` (description, max 255); the detail separates Date and Time (down to the second).
- A wide button inside a wrapper (`.stack-actions`) is spaced the same as a button directly in `.page-in` (`--sp-3`, alias `--gap-btn`).

### Fields and inputs (#145)
Working reference and checklist: docs/development/input-ux-checklist.md.
- **Principle:** choose the control to fit the data type; typing is the last resort. Order: pick > tap > stepper > type.
- 2-4 short options: `Segmented`; >7 options or needs search: `PickerSheet`; small bounded numbers (date 1-31, hour 0-23): a tap grid (`DayGrid`, `HourPicker`); a small whole count: `Stepper` with min/max; percent: preset chips; date: `DateField` (Today/Yesterday + picker); month: `MonthStepper`; amount: `TextField prefix="Rp"` with quick chips and an "All/Remaining" button when there is a reasonable limit.
- Smart defaults (today, the only choice filled in automatically), limits visible in the control, the common case takes a single tap.
- Values sent to the API do not change (plain numbers, `YYYY-MM-DD`, `YYYY-MM`, id); only the way of choosing changes.
- All controls: a label or `aria-label`, touch area `--touch-min`, the right `enterKeyHint`/`autoComplete`/`inputMode`, dark theme contrast.
- Spacing: buttons and chips must not stick to the element above them (amount chips `--gap-chips`; wide buttons `--gap-btn`), on pages and in sheets alike.
- New component tokens (aliases of the existing scale, added to tokens.css at implementation): `--gap-list`, `--pad-detail`, `--gap-detail`, `--gap-btn`, `--gap-chips`, `--chip-h`, `--badge-size`, `--alert-pad`, `--row-icon`, `--field-gap`, `--stepper-btn`, `--grid-cell`, `--inline-gap`; their values are in input-ux-checklist.md section 2.

### Rules moved from the revision-log (#117-#133)

**Compact amounts (#118)**
- `rp()` is always exact. The compact form (K, M) only through `<Amt>` (`rpShort`), with the full amount in `title` and `aria-label`, and `tap` to tap-open the exact number.
- The "primary" test: a number stays exact if (1) it is the amount paid/transferred/recorded, (2) it is the main answer of the page, or (3) it is compared with another number on screen. Passing all three = a secondary may be shortened.
- Shortened: the bill fund and Pocket group totals (Home), Main Wallet balance (Allotment), income (Period history), estimated bills, change/shortfall/backdated (Reports), the Leftover Pocket threshold. Stays exact: "Opening" per pocket, balance/loan hints in forms, all balances, transactions, and tables.
- Every compact number must have its exact number on its destination page.

**Feedback and actions (#117)**
- After a Record transaction, a "Transaction saved" toast appears with an Undo action; a balance transfer uses a toast without Undo.
- The add button on a page (`.float-add`) is labeled so it differs from the Record FAB.
- An empty state always has an action button.
- The Bills list sorts overdue/unpaid first; Home shows the number overdue.
- History is titled per day.
- The Rp field provides quick buttons (000, +1K, +10K, +100K, Clear) and accepts the abbreviations k/m (per language); the Record date defaults to today.
- Onboarding: a "Complete N settings" card in Settings.

**Link rows and single-line rows (#120, #121, #128)**
- A row that is entirely a link uses `.link-row`: no blue underline, with a chevron. The period summary uses an icon tile. The pill radius is always `--r-pill`.
- Single-line rows: the subtitle is truncated with an ellipsis, the title may take 2 lines, the right number does not shrink, meta chips may wrap, long labels are shortened (e.g. "Expense"), and leave room at the bottom for the FAB.
- Layered values in the detail (frequency, bills) are stacked right-aligned.

**Login page (#119)**
- A full `--grad` background, a hero with a large brand and tagline, and the form as a bottom sheet (a floating card on screens >=640px). "Simple modern", not busy.
- `AuthSkeleton` mimics this structure. The `kantong-authed` hint in localStorage decides the skeleton while `/api/me` loads: present = the shell frame, absent = `AuthSkeleton`.

**PWA (#133)**
- `standalone`, `theme_color` `#4b4fd8`, `background_color` `#f4f5fb`, regular + maskable icons from `frontend/icon-source.svg`. A change to the brand colors must also update these values.


### Input components and additional tokens (#147)
- Tokens: --gap-list, --pad-detail, --gap-detail, --gap-btn, --gap-chips, --chip-h, --badge-size, --alert-pad, --row-icon, --field-gap, --stepper-btn, --grid-cell, --inline-gap (aliases of the --sp-* scale).
- Components (ui.tsx): Stepper, DayGrid, HourPicker, DateField, MonthStepper, PresetChips, FilterSheet, TimezonePicker, NoteChips; TextField: maxAmount, fill, reveal. Typing is the last resort; details in development/input-ux-checklist.md.

### Shortcuts (#161)
- A shortcut = a short path to an action that is almost certainly what is meant; it only fills in an initial value and opens an existing sheet. The amount and money decisions still come from the owner; the server is still the guard of the rules; there is always a confirmation; the default date is today; one contextual shortcut per card.
- Not made into shortcuts: running Close period, automatic loan repayment, automatic allotment approval, bypassing the shortfall/loan cover dialog, delete, bulk pay.
- Tokens: --shortcut-h, --shortcut-gap, --shortcut-pad, --shortcut-icon, --shortcut-note (aliases of the existing scale). The list of shortcuts, the mechanism, and test scenarios are in development/shortcut-checklist.md.

### Sheets, keyboard, banner (#166)
- All sheets (`Sheet` and `PickerSheet`) use the `useKeyboardInset` hook: `--kb` from visualViewport raises the sheet above the on-screen keyboard, and the focused field is scrolled to the center. A new sheet must use this component; do not build your own sheet.
- The maximum sheet height is `100dvh - --kb`. When the content is that tall (touching the top edge), the sheet becomes full-screen: `data-full`, 100% width, no rounded corners. A short sheet still sticks to the bottom, with rounded top corners.
- Testing the keyboard without a phone: `?kb=1` (mock keyboard, dev only); DevTools emulation does not show a keyboard.
- Warning banner (`.alert-bar`): link padded `--sp-3`, sub-text spaced `--sp-1`; do not make it too tight.


### Page title (#173)

- Every page uses PageTitle (title + optional description, no icon and no button), with a short accent line above it. Do not use a box or icon because it reads as content.
- The back button is hidden through SHOW_BACK_LINK in Shell.tsx.
