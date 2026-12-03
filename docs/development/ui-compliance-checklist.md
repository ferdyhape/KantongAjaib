# UI/UX Compliance Checklist — Kantong Ajaib

**Status:** Living document (created 2026-12-02, #138) · **Rule source:** [../architecture/04-design-system.md](../architecture/04-design-system.md) · **Decisions:** [revision-log.md](revision-log.md) · **Input revision:** [input-ux-checklist.md](input-ux-checklist.md) (#145)

This document is the **progress reference** for checking ALL rules and principles in `04-design-system.md` against ALL pages. An agent doing the audit must use this document, not memory.

> Note: the evidence in sections 2, 6, and 7 was recorded before the English overhaul and may mention old Indonesian file, component, and route names. Current names: `Beranda` → `HomePage`, `KantongPage` → `PocketPage`, `JatahPage` → `AllotmentPage`, `TabunganPage` → `SavingsPage`, `RiwayatPage` → `HistoryPage`, `RiwayatPeriodePage` → `PeriodHistoryPage`, `TagihanPage` → `BillsPage`, `TutupBulanPage` → `PeriodClosePage`, `LaporanPage` → `ReportsPage`, `NotifikasiPage` → `NotificationsPage`, `KebutuhanPage` → `NeedsPage`, `CatatSheet` → `RecordSheet`, `Riwayat.tsx` → `TxnList.tsx`. Files now live under `frontend/src/features/<domain>/`, the routes are in `frontend/src/app/App.tsx`, and UI text comes from `frontend/src/i18n/locales/{id,en}.json`.

---

## 0. Agent protocol (read first, mandatory)

1. **The source of truth for the rules is `04-design-system.md`.** The "Reference" column points to a section heading there. Before checking a rule, open that section and re-read its text; do not rely on the summary here.
2. **Do not mark `[x]` without evidence.** Write brief evidence in the Evidence column: a grep command + its result, a file:line, or "screenshot 412px /route". Without evidence = stays `[ ]`.
3. **One status per cell.** `[ ]` not done, `[~]` in progress/open finding, `[x]` passed + evidence, `[n/a]` not applicable (write the reason), `[!]` violated and not yet fixed (record in section 6).
4. **Order of work:** (a) global static checks (section 2), (b) per-page checks (section 4) in the browser at 412px and 360px, light and dark, (c) fix findings, (d) redo the affected cells, (e) final verification (section 5).
5. **If a rule is ambiguous, ask the owner** (one question at a time through `ask_user`); record the answer in `revision-log.md` BEFORE changing code (AGENTS.md).
6. **Do not change what was not asked.** Fixes are only for rule violations recorded in section 6. Do not add features.
7. **Do not commit/push** unless the owner asks.
8. **How to take screenshots:** width 412px (main) and 360px (limit). Long pages: `document.documentElement.style.zoom='0.45'` then screenshot. Test data: the demo account (`demo@kantongajaib.test` / `password`); long text: the stress account (`StressSeeder`).
9. **Every page check must include the extreme scenarios (section 1b).** Normal data alone is not enough.
10. **Report only what is actually visible or tested.**
11. Each time a block is finished, update the progress table in section 7.
12. **Script = filter, eyes = judge.** Script results (section 2b) only set priority. A matrix cell may be `[x]` only if the agent itself SAW the screenshot of that page in the canvas browser, including pages that pass the script. Information priority, icons, bold weight, and tidiness can only be judged by looking.
13. **Visual evidence is mandatory per cell**: write what is visible, e.g. "412px light, stress account, S1+S3: 2-line title truncated cleanly, amount right-aligned". Empty notes, "ok", or "passed script" are not valid.
14. **Minimum screenshots per page**: (a) 412px light demo account; (b) 360px stress account; (c) one dark theme view; (d) the single heaviest extreme scenario for that page. Long pages are viewed in sections (zoom out or scroll), not just the first screen.
15. **Violations visible only to the eye** are recorded in section 6 with the `visual` tag; no script covers them.

---

## 1. Page inventory (source: `frontend/src/app/App.tsx`)

| ID | Route | File | Type |
|---|---|---|---|
| P01 | `/` | `HomePage.tsx` | parent |
| P02 | `/pockets/:kind` (token, main, leftover) | `PocketPage.tsx` | parent |
| P03 | `/allotment` | `AllotmentPage.tsx` | parent |
| P04 | `/savings` | `SavingsPage.tsx` | parent |
| P05 | `/savings/:id` | `PocketDetailPage.tsx` | detail |
| P06 | `/history` | `HistoryPage.tsx` | parent (list + filters) |
| P07 | `/history/:id` | `TransactionDetailPage.tsx` | detail |
| P08 | `/needs/:id` | `NeedDetailPage.tsx` | detail |
| P09 | `/bills` | `BillsPage.tsx` | parent |
| P10 | `/period-close` | `PeriodClosePage.tsx` | parent |
| P11 | `/period-close/balance` | `PeriodCloseBalance` (in `PeriodClosePage.tsx`) | detail |
| P12 | `/reports` | `ReportsPage.tsx` | parent (charts) |
| P13 | `/reports/:section` (trend, variance, etc.) | `ReportDetailPage` (in `ReportsPage.tsx`) | detail |
| P14 | `/log` | `LogPage.tsx` | parent (list + filters) |
| P15 | `/log/:id` | `LogDetailPage.tsx` | detail |
| P16 | `/period-history` | `PeriodHistoryPage.tsx` | parent |
| P17 | `/period-history/:id` | `PeriodHistoryDetail` (in `PeriodHistoryPage.tsx`) | detail |
| P18 | `/period-history/:id/balance` | `PeriodHistoryBalance` (in `PeriodHistoryPage.tsx`) | detail |
| P19 | `/settings` | `SettingsPage.tsx` | parent |
| P20 | `/needs` (opened from Settings) | `NeedsPage.tsx` | sub |
| P21 | `/settings/notifications` | `NotificationPrefsPage.tsx` | sub |
| P22 | `/notifications` | `NotificationsPage.tsx` | parent |
| P23 | Sign in / Register / Verify email / Forgot and reset password (signed out) | `features/auth/*` (`/register`, `/verify-email`, `/forgot-password`, `/reset-password`) | special |
| P24 | Sheets/modals: Record (`/?record=1`), Token calculator, Transfer, Withdraw Leftover, PickerSheet | `RecordSheet.tsx`, `ui.tsx`, `TokenCalc.tsx`, etc. | overlay |
| P25 | Shell: topbar, bell, bottom bar/rail, FAB, back button, pull-to-refresh | `Shell.tsx` | frame |
| P26 | System pages: Forbidden (`/forbidden`), Not found (`*`), Server error, Offline | `features/system/*` | special |

> When a new route is added, add its row here and in the section 4 matrix BEFORE continuing the audit. `/search` (`SearchPage.tsx`) is not in the matrix yet.

---

## 1b. Extreme (stress) scenarios — MANDATORY in every page check

Every cell in the section 4 matrix must be checked with normal data AND the following extreme scenarios. A cell must not be `[x]` if the applicable extreme scenario has not been tested. Record which scenarios were used in the Evidence/Notes column (e.g. "S1,S3,S6 @360px").

**Test data:** the account `stress@kantongajaib.test` / `password` (`php artisan db:seed --class=StressSeeder` after DemoSeeder). If the data you need is not yet in the seeder (e.g. 60 pockets, a 300-character name), create it through the UI/API or add it to StressSeeder, then record it in the revision log.

| ID | Scenario | Applies to | What must happen |
|---|---|---|---|
| S1 | Very long text (200–300 characters) in pocket names, needs, transaction titles/notes, log reasons, savings names, period names | every page that shows user text | truncated with an ellipsis or wrapped cleanly; no horizontal scroll; does not widen the hero/card; buttons and amounts stay visible |
| S2 | A long word without spaces (`aaaa…` 120+), a long URL, emoji, RTL/accented characters, HTML/script tags (`<b>`, `<script>`) | same as S1 | does not break out of the container; HTML shows as text, not executed |
| S3 | A very large amount (Rp 999,999,999,999) and a very small one (Rp 1), zero, negative/shortfall | everything that shows amounts | not clipped, stays `nowrap` right-aligned, does not overlap the label; zero shows 0 |
| S4 | Lots of data: 600+ transactions, 50+ pockets/needs, 100+ log entries, 24+ periods, 100+ notifications | every list | the parent still summarizes (≤ 4 rows, log ≤ 3); the pager works; scrolling performance is reasonable; no frozen screen |
| S5 | Completely empty data (a new account with no data) | every page | `EmptyState` + action; no NaN/undefined/meaningless dashes |
| S6 | A single item and odd counts (1, 3, 5 items) in grids/shortcuts | grids and lists | the odd item stretches to full width; does not hang alone |
| S7 | Narrow widths 320px and 360px, width 412px, tablet 768px, desktop ≥ 1280px | all | nothing clipped, overlapping, or scrolling horizontally |
| S8 | [n/a] Extreme appearance settings: "very large" font size, "roomy" density, "round" radius, different font (when active) | all | not applicable: appearance settings are not active in the code |
| S9 | [n/a] Dark theme + contrast | all | not applicable: there is no dark theme in the code |
| S10 | Slow and failing network: 3G throttle, fetch held, backend off, 401/403/404/422/500 responses | everything that loads data | one skeleton; `ErrorState` + Try again; 401 leads to sign-in; a 404 detail (id does not exist) gives a clear message, not an empty screen |
| S11 | Invalid ids in the URL (`/log/abc`, `/history/99999999`, `/reports/nonsense`, `?page=-1`, `?month=nonsense`) | detail and filtered pages | a clear message or a safe redirect; no crash |
| S12 | Double/fast clicks, double submit, repeated Back/Forward, refresh mid-action | forms and actions (Pay, Transfer, Cancel, Close period) | no duplicate transaction; the button is disabled while processing |
| S13 | Extreme form input: empty, spaces only, 1000 characters, decimals/negatives/zero/letters in Rp fields, invalid dates, pasted text | all forms and sheets | validation with a message under the field; no 500; the stored value respects the limit |
| S14 | Extreme filters and search: all filters combined, a search with no results, special characters (`%`, `_`, `'`, `"`, `\`), filters from the URL | History, Log, Reports | correct results; a filter empty state + Reset; no SQL error |
| S15 | Lots of notifications/bell: a 99+ number badge | Shell, Notifications | the badge does not leave its frame |
| S16 | Keyboard only and screen reader: Tab passes through all controls, Esc closes a sheet, focus returns to the trigger | all overlays and pages | a sensible focus order; focus is visible |
| S17 | Boundary dates: month/year change, 29–31, 1 January, a period with no transactions, time zones | dated pages, Close Period, Bills | correct dates and periods |
| S18 | Long period history: 12+ closed months | Period history, Reports | the parent stays compact; tables in the detail do not overflow |

How to use: each matrix cell names the minimum relevant scenarios; if a scenario does not apply, write `[n/a]` + the reason. Findings from extreme scenarios are recorded in section 6 with their scenario ID.

---

## 2. Global static checks (code)

Run from `D:\Research\Kantong-Ajaib\frontend`. Fill in the results in the Evidence column.

| ID | Check | Reference (04-design-system.md) | How | Status | Evidence |
|---|---|---|---|---|---|
| G01 | No hex/rgb/hsl outside `tokens.css` | 7 > Tokens and consistency | grep `#[0-9a-fA-F]{3,8}\b\|rgba?\(\|hsla?\(` in `src` other than `styles/tokens.css` (ignore comments/URLs) | [x] | grep 0 hits outside tokens.css (11 hits = #NNN comments) |
| G02 | No raw `font-size` (px/rem) outside tokens | 3 > Typography | grep `font-size:` that is not `var(--fs-`/`var(--type-` | [x] | 0 raw font-size (86 all tokens) |
| G03 | No raw numeric `font-weight` | 3 > Typography (weight) | grep `font-weight:\s*[0-9]` | [x] | 0 hits |
| G04 | No raw `line-height`/`letter-spacing` in components | 3 > Typography | grep `line-height:\|letter-spacing:` that are not tokens | [x] | fixed (#139); originally letter-spacing 0 hits; raw line-height: index.css:1422 `1.5` (use --lh-*) |
| G05 | No raw numeric `z-index` (except 1 ornament) | 3 > Layers; 7 > Tokens | grep `z-index:` | [x] | 1 hit: .auth-hero > * z-index:1 (ornament, allowed) |
| G06 | `margin`/`padding`/`gap` use `--sp-*`; raw px only structural (1px lines, insets, offsets) | 3 > Spacing; 7 > Tokens; #137 repeated sizes | grep `(margin\|padding\|gap)[a-z-]*:[^;{}]*[0-9]px`; repeated values → token | [~] | 2 raw px: index.css:1877 margin-left:-4px (optical select offset), :1887 margin-top:1px (icon aligner); structural, awaiting owner decision |
| G07 | `border-radius` through `--r-*` (pill = `--r-pill`) | 3 > Shape; #120 | grep `border-radius:` that is not `var(--r-` | [x] | 0 hits outside --r-* and 50% |
| G08 | Shadows through tokens | 7 > Tokens | grep `box-shadow:` that is not `var(--` | [x] | 0 hits outside tokens |
| G09 | Repeated sizes (field height, controls, charts, decoration, nav) use `--fld-h`, `--ctl-h`, `--chart-h`, `--deco-l/s`, `--nav-h`, `--touch-min`; no repeated raw numbers | 7 > #137 (repeated sizes) | grep `height:\|width:` with repeated px values | [x] | fixed (#139); originally index.css:1871 .fld input/select min-height:24px raw (besides the 1px sr-only and media queries) |
| G10 | No undefined tokens (`var(--x)` without a definition) | 7 > Tokens | script: collect `var(--...)` in CSS/TSX, compare with the definitions in `tokens.css` | [x] | undefined var(--*) only dynamic prefixes (--tok-,--cat-) and inline properties (--i,--tint,--tone) |
| G11 | No inline styles with raw colors/sizes in TSX | 7 > Tokens | grep `style=\{\{` then review the values | [~] | 3 inline: HomePage:110 & TxnList:36 (--i/tone tokens), SavingsPage:226 width:% dynamic; all legitimately dynamic |
| G12 | No unused CSS added by new features | 7 > Tokens | review new classes (`.log-*`, `.link-row`, etc.) are used | [ ] | not checked yet |
| G13 | All icon buttons have an `aria-label` | 7 > Accessibility | grep `<button` without child text/`aria-label`; review `round` | [~] | single-line regex: 0 real violations (HomePage:50 has the "Record" label); multi-line buttons need a visual check/R9 |
| G14 | All `Link`/`href`/`navigate()` go to routes that exist in `App.tsx` | #137 > relevant links; #138 Links | collect all `to=`/`navigate(`/`href=` + the backend notification `link`; match against section 1 | [x] | 47 to/href/navigate links match the 23 App.tsx routes; backend notification links not checked yet |
| G15 | Every detail route is registered in `backTarget()` and `originLabel()` (`Shell.tsx`) | 7 > Back button (#131); #137 | compare the route list with both functions | [x] | backTarget and originLabel cover all detail and parent routes |
| G16 | Every page has its own skeleton; no double skeleton | 7 > Skeleton; Page states | review `Skeletons.tsx` + usage per page | [~] | all pages have a skeleton; doubles not checked visually yet |
| G17 | `EmptyState`/`ErrorState` are used (not just `hint` text) | 7 > Page states | grep `isError`/`isLoading` per page | [x] | fixed (#139); originally ReportsPage, PeriodHistoryPage (list+detail), SettingsPage had no ErrorState (Settings: <p.error>); Period history showed a skeleton forever on error/404 |
| G18 | All animations/transitions are disabled under `prefers-reduced-motion` (and `data-motion`) | 5; 7 > Skeleton and animation | grep `animation:\|transition:\|@keyframes` vs the reduce block | [x] | index.css:56 global reduced-motion (* animation/transition none) |
| G19 | `.stagger` ≤ 6 steps | 7 > Skeleton and animation | grep `stagger`/`animation-delay` | [x] | .stagger delay min(--i,6) |
| G20 | A single `Switch` component; no hand-made switches | 7 > Toggle | grep `type="checkbox"`/`role="switch"` | [x] | only ui.tsx:208 (Switch) |
| G21 | `rp()` exact except through `<Amt>`; compact only in secondary lists | #118 | grep `rpShort(` only in `Amt`; review `Amt` usage | [x] | rpShort only in ui.tsx (Amt) |
| G22 | The pager scrolls to the top; `Shell` `scrollTo(0,0)` when `pathname` changes | 7 > Page states; Scroll position (#138) | grep `scrollTo` | [x] | Shell scrollTo(0,0) on pathname; LogPage/HistoryPage scroll to top on page change |
| G23 | History/Log/Reports filters are kept in the URL | 7 > Margins and tidiness; #137 | review `useSearchParams` | [x] | useSearchParams in ReportsPage, LogPage, HistoryPage |
| G24 | Theme/appearance `data-*`: when `data-*` is enabled, all tokens named in the #97 table change; when temporarily disabled (#101), the document is consistent | Appearance preferences (#97) | review `theme.ts`, `index.html`, the table in the document | [!] | there is no theme/data-* code at all (no dark mode); 04-design-system.md line 70 still describes data-* as active, contradicting the #101 note at line 82; S8/S9/B13 become n/a |
| G25 | `tsc -b` clean, `npm run lint` 0 errors, `vitest` passes | 7 > How to check | run the three commands | [x] | tsc 0 errors; lint only 5 old warnings (Shell/ReminderGate); vitest 17/17 |
| G26 | PWA `theme_color`/`background_color` match the brand tokens | PWA (#133) | compare `vite.config`/manifest with `--accent`/`--bg` | [x] | manifest theme_color #4b4fd8 = --accent; background #f4f5fb = --bg; the theme-color meta is the same |
| G27 | No generic terms ("Items", "Records") | 1 > Product vocabulary | grep UI text | [x] | 0 generic terms (the Submit regex hit is only type="submit") |

---

## 2b. Automated browser inspection (Playwright)

Complements, does not replace, the visual check in section 4. Script: `e2e/ui-audit.spec.ts` (**not created yet**; built together with the Playwright E2E track, runs on the `kantong_ajaib_e2e` DB with the demo and stress accounts; the Playwright scripts that exist today are `frontend/e2e/ui-audit.mjs`, `btn-audit.mjs`, and `row-lines.mjs`). Until the script exists, rows R1–R12 are done manually through `evaluate_javascript` in the canvas browser and their status stays `[ ]`.

**Execution matrix:** every route in section 1 (P01–P26, valid ids) × widths 320, 360, 412, 768, 1280 × light/dark theme × demo and stress accounts (S1–S4). Pages are loaded from a direct URL and awaited until the network is idle.

| ID | Automated check | Passes when | Related rules |
|---|---|---|---|
| R1 | Horizontal overflow: `document.documentElement.scrollWidth > clientWidth` | none | C, I |
| R2 | Elements outside the frame: `getBoundingClientRect().right > innerWidth` or `left < 0` (except elements that intentionally `overflow` inside a scroll container) | none | C, I |
| R3 | Touch targets: buttons, links, inputs, `[role=button]` with a height or width < `--touch-min` (44px) | none (except inline links inside text) | E, O |
| R4 | Console errors and warnings, failed requests (unintended status ≥ 400) | zero | M |
| R5 | Text truncated without an ellipsis: elements with `scrollWidth > clientWidth` that are not `text-overflow: ellipsis`/`line-clamp` | none | I |
| R6 | Overlap: two interactive elements or text boxes intersecting (not parent-child) | none | C |
| R7 | Computed font size and weight (`getComputedStyle`) only take values from the `--fs-*`, `--fw-*` tokens; weight ≥ 700 is counted and reported per page | all from tokens; bold weight does not dominate | H |
| R8 | Text vs background contrast (WCAG AA 4.5:1, 3:1 for large text) in light and dark themes | passes | K, O |
| R9 | Accessible names: buttons/links/icons without text must have an `aria-label`; images have `alt`; fields have labels | none empty | O |
| R10 | Number of list rows on a parent page (selector `.row`/`.list > *`) | ≤ 4 (log ≤ 3) on the stress account | D |
| R11 | Initial scroll: after a new navigation `scrollY === 0` | true | C |
| R12 | Keyboard focus: Tab 30 times; every focus has a visible outline and does not get trapped; Esc closes a sheet and focus returns to the trigger | passes | O |

**How an agent uses this**
1. Run `npm run e2e -- ui-audit` (after the script is built). Save the output and failure screenshots in `docs/development/ui-audit-output/` (do not commit if large).
2. Each failure becomes one row in section 6 with an A# ID, the page, width, theme, and account.
3. Passing automatically does **not** automatically mean `[x]` for a matrix cell: information priority, icons, typography, and tidiness are still judged by eye (section 0, rules 12–15).
3a. The script saves a screenshot of each page × width × theme × account combination to `docs/development/ui-audit-output/`. The agent opens all those marked failed, plus a sample of passing pages (at least one per page), to make sure the script did not miss a visual problem.
4. Do not loosen thresholds to pass. Exceptions must be recorded with their reason in section 6.

---

## 3. Rule catalog (index to the source document)

Each rule has an ID. The page matrix (section 4) refers to these IDs. "Check" = what is checked on the page; "Tool" = G (static) / B (browser) / T (test).

### A. Basic principles — "1. Principles"
| ID | Rule | Check | Tool |
|---|---|---|---|
| A1 | History/log are easy to open and read | each related page has a path to History/Log | B |
| A2 | Clear markers for special states (loan, extra token, backdated, cover) | markers are visible and consistent | B |
| A3 | A smooth SPA: no blank/flickering screens when navigating | transitions, skeleton | B |
| A4 | Color on data, not on the frame; green/red only for meaning | no decorative color | B |
| A5 | Reference style: gradients only as an accent; no frosted glass/glow; surfaces separated by tone differences | visual review | B |
| A6 | Numbers are typography: large, no icons in circles, `tabular-nums`, amounts right-aligned | amounts right-aligned | B |
| A7 | Product vocabulary | G27 | G |
| A8 | Honest states: zero shows 0, empty shows a dash, empty sections stay framed | empty data | B |

### B. Tokens — "3. Visual Tokens", "Tokens and consistency", "#97", "#102"
| ID | Rule | Tool |
|---|---|---|
| B1 | Colors only from tokens; hex only in `tokens.css` | G01 |
| B2 | Font sizes only `--fs-*`/`--type-*` | G02 |
| B3 | Weights only `--fw-*`; `--fw-extrabold` only for balance figures and monograms | G03 + B |
| B4 | Line height/letter spacing from `--lh-*`/`--ls-*` | G04 |
| B5 | Spacing from `--sp-*` | G06 |
| B6 | Radius from `--r-*` | G07 |
| B7 | z-index from `--z-*` | G05 |
| B8 | Repeated sizes from tokens (`--fld-h`, etc.) | G09 |
| B9 | Shadows from tokens | G08 |
| B10 | No undefined tokens | G10 |
| B11 | One style per role (`.btn`, `.btn.soft`, `.chip`, `.row`, `.trx`, `.detail`, `.section-group`); no new variants | G12 + B |
| B12 | Appearance preferences (#97) work on font size, density, radius, accent, font, motion (when active) | B (test each option on a sample page) |
| B13 | [n/a] Light and dark are both readable (4.5:1 contrast, no leftover colors); there is no dark theme | B |

### C. Layout and navigation — "2. Layout", "Back button (#131)", "Spacing"
| ID | Rule | Tool |
|---|---|---|
| C1 | Mobile-first; desktop: left rail, content max 720px | B (≥1024px) |
| C2 | Bottom bar on phones; the "+" FAB does not cover the last content | B |
| C3 | Content-to-bottom-bar spacing a uniform 76px, all pages | B |
| C4 | Spacing from the first content to the topbar = the `.shell-main` padding, no extra gap | B |
| C5 | Breadcrumb/back button on all pages except Home; label = the origin page; fallback = the parent | B + G15 |
| C6 | A new page starts at the top | B + G22 |
| C7 | Back may restore the position or stay at the top; it must not stop mid-page on a new page | B |
| C8 | Only one pull-to-refresh (in `Shell`), respects reduced-motion | B |
| C9 | Test ±360px: not cramped, not overlapping, not truncated without an ellipsis | B (360px) |

### D. Information priority and page splitting — "#137", "#138 Information priority"
| ID | Rule | Tool |
|---|---|---|
| D1 | Order: main figure/status → main action → 3–4 rows or 1 chart → "See all/details" | B |
| D2 | Parent: list ≤ 4 rows (log ≤ 3), 1 chart, summary ≤ 6 rows | B |
| D3 | Wide tables, reasons/notes, references, technical markers, long lists only in the detail | B |
| D4 | One page one purpose (charts and tables are separate) | B |
| D5 | Each parent has a clear link to the detail | B |
| D6 | Detail: registered in `backTarget`/`originLabel`, has a skeleton, the URL carries the state | G14–G16 |
| D7 | No card/page is forced to be cramped; when cramped → split into a detail | B (360px) |
| D8 | The detail hero card has no progress bar (percent/target as text) | B |
| D9 | Savings row: title → amount + percent → bar (only when there is a target) | B |

### E. Buttons — "Buttons", "#138 Buttons"
| ID | Rule | Tool |
|---|---|---|
| E1 | Buttons look like buttons; no actions styled as "underlined text" | B + G |
| E2 | Hierarchy: primary `.btn` one per view; secondary `.btn.soft` (white, shadow, accent text, chevron when going to another page); danger in the `--bad` tone always with a confirmation | B |
| E3 | `a.btn` without underline, centered | B |
| E4 | Single-line buttons, a short verb, no wrapping | B (360px) |
| E5 | Touch target ≥ `--touch-min` (44px) | B |
| E6 | Disabled secondary buttons: lower opacity, no shadow | B |
| E7 | Action text on main cards is medium-sized; a button that represents an action | B |
| E8 | `.float-add` is labeled, different from the Record FAB | B |
| E9 | Round `.round` buttons only for actions clear from icon + label | B |
| E10 | Icon buttons have an `aria-label` | G13 |

### F. Links — "Rows, cards, and links", "#138 Links", "#120"
| ID | Rule | Tool |
|---|---|---|
| F1 | Rows/cards that have a referenced page are clickable (`Link`) | B |
| F2 | Links in text/detail: accent color, no long underline | B |
| F3 | Relevant destination: entity → entity page; filtered lists are labeled "See …" | G14 + B (click each link) |
| F4 | Notification and shortcut links go to routes that exist | G14 + B |
| F5 | Long names in a link are cut to 1–2 lines | B (stress) |
| F6 | Full link rows use `.link-row` (chevron, no blue underline) | B |

### H. Typography — "#138 Typography", "#127", "3 > Typography"
| ID | Rule | Tool |
|---|---|---|
| H1 | Not all text is bold; bold only for what needs highlighting | B |
| H2 | Max 2–3 weights per view | B |
| H3 | Size follows priority: main focus largest, supporting smaller/dimmer, meta smallest | B |
| H4 | Two elements of different priority do not appear the same size and weight | B |
| H5 | No enlarging/bolding every element to "look important" | B |
| H6 | One focal point per view | B |
| H7 | Numbers `tabular-nums`; headings `text-wrap: balance` | G + B |
| H8 | Typed field values `--fs-m` regular | B |
| H9 | Calculation results use medium weight, not semibold | B |

### I. Long text — "#127", "#138 Long text", "#121"
| ID | Rule | Tool |
|---|---|---|
| I1 | User text is safe for 100+ characters and words without spaces (`overflow-wrap:anywhere`, `min-width:0`, `minmax(0,1fr)`) | B (stress) |
| I2 | Titles max 2 lines with an ellipsis; amounts `nowrap` | B (stress) |
| I3 | Hero titles and `dl.detail` values are limited to 2 lines; full text in the details section | B (stress) |
| I4 | Single row: left text ellipsized, right number does not shrink; a title may wrap only in `.row-main`; meta chips may wrap | B |
| I5 | Wide tables inside `.rpt-scroll`; the name column is sticky and may wrap | B |
| I6 | Legends of charts with many series are cut/hidden | B |
| I7 | Tested with StressSeeder | B |

### J. Icons — "#138 Icons", "Rows, cards, and links"
| ID | Rule | Tool |
|---|---|---|
| J1 | On non-detail pages, text that a familiar icon can represent is replaced with an icon; details stay text | B |
| J2 | One icon one meaning across the app; from the same `Icon` set; size/stroke from tokens | G + B |
| J3 | A standalone icon has an `aria-label`/`title` and a touch target ≥ 44px; ambiguous → add short text | G13 + B |
| J4 | Critical information (amounts, danger status) is not only an icon/color | B |
| J5 | Small markers (e.g. Default loan) use an icon, not a text chip; text chips only in the detail | B |
| J6 | Do not stack decorative elements in one row | B |

### K. Color — "#132", "1 > Color on data"
| ID | Rule | Tool |
|---|---|---|
| K1 | Neutral base + purple; other colors only when meaningful | B |
| K2 | `--good` income, `--bad` expense/overdue, `--warn` warning; not for decoration | B |
| K3 | Token/needs icons: `--tok-1..6` via `tokenPalette` (`need_id % 6`), no green/red, consistent across pages | B |
| K4 | The bottom navbar's top corners `--r-card` | B |
| K5 | Color is never the only marker | B |

### L. Fields and forms — "#126", "#117"
| ID | Rule | Tool |
|---|---|---|
| L1 | Floating labels (centered when empty, rising on focus/filled; always-filled fields: date, select, Rp prefix) | B |
| L2 | No double labels in a sheet with the same title | B |
| L3 | Focus: accent border + soft ring; error: icon + message below; disabled: dimmed | B |
| L4 | Select > 7 options → PickerSheet with a search column; number choices use `sheet` | B |
| L5 | `type=search` has a clear-content button | B |
| L6 | Rp field: quick buttons (000, +1k, +10k, +100k, Clear), abbreviations k/m (per language), numeric keyboard | B |
| L7 | The Record date defaults to today | B |
| L8 | Switch text is short; long hints are not repeated | B |

### M. Page states — "Page states (#125)", "Skeleton and animation", "#119"
| ID | Rule | Tool |
|---|---|---|
| M1 | Empty → `EmptyState` (icon, one sentence, action; `compact` in sections) | B |
| M2 | Load failure → `ErrorState` + *Try again* | B (turn the backend off) |
| M3 | Empty filter result → a dedicated message + *Reset filters* | B |
| M4 | One page = one skeleton; held until all layout queries finish | B + G16 |
| M5 | The skeleton follows the content shape; does not include titles/sections if the page already shows them | B (hold fetch) |
| M6 | No generic frame before the page frame; no lazy-loading of pages with their own skeleton | G16 |
| M7 | History: active filter chips `.chip-btn.removable` + Reset | B |
| M8 | Transaction detail: Share + Cancel; no Edit | B |
| M9 | Sign-in page: #119 style + `AuthSkeleton`; `kantong-authed` decides the skeleton | B |
| M10 | A "Saved" toast + Undo after Record; moving balances has no Undo | B |
| M11 | Bills list: overdue/unpaid first; Home shows the overdue count | B |
| M12 | History with per-day headings | B |
| M13 | Onboarding "Complete N settings" | B |

### N. Special components — "Switch", "Token calculator", "Notifications", "#118", "#120", "#128"
| ID | Rule | Tool |
|---|---|---|
| N1 | One `Switch`; the knob is centered and slides fully | G20 + B |
| N2 | The Token calculator modal: frequency in the Allotment item; a "Make it a reminder" switch; short labels ("Times") fit at 360px | B |
| N3 | An "n left / Used up" chip in the Token Pocket; a read-only frequency row in the Need detail; a hint in Record | B |
| N4 | Layered values in the detail are stacked right-aligned | B |
| N5 | Bell + number badge (danger color token); 60-second polling | B |
| N6 | Notification list: grouped per day in one `.notif-list` card, an icon per type (`.tile-ic`), a medium title (semibold when unread) + body ≤ 2 lines, time top right, `.notif-dot` | B |
| N7 | Notification settings: Segmented Off / In app / App + email, a sheet per type | B |
| N8 | The `/?record=1` link opens the Record sheet | B |
| N9 | Compact amounts only through `<Amt>` (title + aria-label + `tap`); primary test (#118); every compact number has an exact one on the destination page | G21 + B |
| N10 | The period summary uses icon tiles | B |

### O. Accessibility — "5", "Accessibility (#125)"
| ID | Rule | Tool |
|---|---|---|
| O1 | Text contrast ≥ 4.5:1, both themes | B |
| O2 | Visible focus (`:focus-visible` uses `--accent`) | B (Tab) |
| O3 | All controls can be used with the keyboard | B (Tab/Enter/Esc) |
| O4 | `prefers-reduced-motion` is respected | G18 |
| O5 | The interface language is Indonesian or English (all text from the i18n catalog, nothing hard-coded) | G27 |
| O6 | Icon-only buttons have an `aria-label` | G13 |

### Q. PWA — "PWA (#133)"
| ID | Rule | Tool |
|---|---|---|
| Q1 | Manifest: standalone, theme/background color, regular + maskable icons | G26 |
| Q2 | `/api` and `/sanctum` are never cached by the service worker | B/T |

---

## 4. Page × rule matrix

Fill each cell with `[ ]`, `[~]`, `[x]`, `[n/a]`, or `[!]`. One cell = one page checked for one rule group in the browser (412px, then 360px; light, then dark for B13), with normal data AND the relevant extreme scenarios S1–S18 (section 1b). Rule groups:

- **K-DENS** = C9, D1–D9 (crowding + priority + splitting)
- **K-BTN** = E1–E10
- **K-LINK** = F1–F6 (click every link, record the destination)
- **K-TYPO** = H1–H9 + B3
- **K-LONG** = I1–I7 (stress account)
- **K-ICON** = J1–J6
- **K-COLOR** = K1–K5 + A4 + B13
- **K-FORM** = L1–L8 (form pages only)
- **K-STATE** = M1–M13 (empty, error, skeleton, filter)
- **K-NAV** = C2–C8 (back, scroll, spacing, pull-to-refresh)
- **K-A11Y** = O1–O3, E10

| Page | K-DENS | K-BTN | K-LINK | K-TYPO | K-LONG | K-ICON | K-COLOR | K-FORM | K-STATE | K-NAV | K-A11Y | Special notes (rules N/A/…) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P01 Home | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | A1, A6, N9, M11, odd shortcuts stretch to full width |
| P02 Pockets (token/main/leftover) | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | K3, N3, A2 (Leftover/loan), PocketLog ≤ 3 |
| P03 Allotment | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | N2, N9 |
| P04 Savings | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | D9, J5 |
| P05 Savings/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | D8, movements ≤ 4 |
| P06 History | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | M3, M7, M12, G23, pager |
| P07 History/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | M8, F3 (need → /needs/:id), I3 |
| P08 Needs/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | N3, N4, transactions ≤ 4 |
| P09 Bills | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | M11, N9 |
| P10 Close Period | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | top 4 balances + "See all" |
| P11 Close Period/balance | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | D6 |
| P12 Reports | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | D2 (1 chart), I6, N9 |
| P13 Reports/:section | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | I5, filters in the URL |
| P14 Log | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | M3, URL filters, rows only origin→destination, type·time, amount |
| P15 Log/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | I3 (2-line hero), F2 |
| P16 Period history | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | F6, N10, N9 |
| P17 Period history/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | top 4 balances + link |
| P18 Period history/:id/balance | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | D6 |
| P19 Settings | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | M13, no double headings, B12 |
| P20 Needs (from Settings) | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | N1, L4 |
| P21 Settings/Notifications | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | N7 |
| P22 Notifications | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | N5, N6, F4, M1 |
| P23 Sign in/Register | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | M9, L1–L3 |
| P24 Sheets/modals | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | L1–L8, N2, M10, `--z-sheet/picker/toast` |
| P25 Shell | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | C1–C8, K4, N5, E8 |

### Additional cross-page checks (not per page)
| ID | Check | Status | Evidence |
|---|---|---|---|
| X1 | Desktop ≥ 1024px: left rail, content ≤ 720px, all pages reasonable (C1) | [ ] | |
| X2 | Dark theme: walk through all of P01–P25 (B13, K5) | [ ] | |
| X3 | Every `Link` on every page is clicked and lands somewhere relevant (F3/F4) | [ ] | |
| X4 | The back button from each entry point (≥ 2 origins per detail) shows the correct origin label (C5) | [ ] | |
| X5 | Each page's skeleton: hold the fetch then `pushState` (M5) | [ ] | |
| X6 | Backend off: every page shows `ErrorState` + Try again (M2) | [ ] | |
| X7 | Stress account: all pages that show names/titles/notes (I1–I7) | [ ] | |
| X8 | Test each Appearance preferences option when active (B12) | [ ] | |
| X9 | Icon audit: list all text meta rows on non-detail pages, decide which become icons (J1) | [ ] | |
| X10 | Typography audit: list the `--fw-semibold`/`--fw-bold`/`--fw-extrabold` elements and make sure each use is justified by priority (H1–H6) | [ ] | |

---

## 5. Final verification (after all the cells above are done)

| ID | Step | Status | Evidence |
|---|---|---|---|
| V1 | `npx tsc -b` clean | [ ] | |
| V2 | `npm run lint` 0 errors | [ ] | |
| V3 | `npm test -- --run` passes | [ ] | |
| V4 | Backend `php artisan test` passes (when the backend changed) | [ ] | |
| V5 | A 360px screenshot for every changed page | [ ] | |
| V6 | `revision-log.md` has an entry for every behavior/rule change | [ ] | |
| V7 | `04-design-system.md` updated when there is a new rule; this checklist updated when there is a new rule or route | [ ] | |
| V8 | A report to the owner: only what is verified, with the section 7 progress table | [ ] | |

---

## 6. Findings log

Format: `T-nn · page · rule (ID) · description · action · status`.

| ID | Page | Rule | Finding | Action | Status |
|---|---|---|---|---|---|
| T-01 | all | Touch 44px (R3) | Back links, "See all", small buttons, chips, table links, Allotment rows below 44px | `::after` 44px touch area (#139) | fixed |
| T-02 | Log (360px) | Typography tokens (R7) | The transaction row `small` was 11.67px (browser default) | `--fs-xs` | fixed |
| T-03 | Reports (320px, S5) | Overflow (R1) | `.chart-box` was 29px wider than the card | `min-width:0` | fixed |
| T-04 | Reports, History, Notifications (S5) | Touch (R3) | Segmented options 32px | 44px | fixed |
| T-05 | Reports Trend/Variance (S1, S2) | Long text, excess bold (#137) | Need names 7 lines, the whole column bold | cut to 2 lines, `medium`, Total stays bold | fixed |
| T-06 | Settings, Needs, Pockets, pocket detail | Accessibility (R9) | No `h1` | sr-only `h1` | fixed |
| T-07 | all | Touch (R3) | `.act` tiles 40–43px wide at 320–360px; short table links ("Coffee") 28px wide | not yet; height already 44px | open (owner decision) |
| T-08 | Failed/404 details (S11) | Accessibility (R9) | No `h1` on ErrorState | not yet | open |
| T-09 | Needs (Settings), Home | Information priority (#137) | "per token" repeated in every row | not yet | open (proposal: move to the title) |
| T-10 | History, Log | Consistency | The month field shows the default placeholder `---------- ----` | not yet | open (browser default) |
| T-11 | Period History (360px) | Long text (R5) | "Rp 91.6m" breaks across lines, "m" hangs alone | non-breaking space in `rpShort` (test updated) | fixed |
| T-12 | Bills (360px) | Long text (#137) | The name "Installment" truncated to "Instal…" because of the Overdue chip | title + chip may wrap | fixed |
| T-13 | Notifications | Consistency | Server-sent text writes "Rp3,500,000" without a space (other formats "Rp 3,500,000") | not yet; it is in the backend | open (owner decision: server) |
| T-14 | History detail | Consistency | The Type value shows in lowercase ("income") | not yet | open (minor) |
| T-15 | Need Pockets | Information priority (#137), chips | The gray chip "2 left · 0/2 today" in every row looked like a status and made row heights uneven | small plain text; the chip stays in the detail | fixed |
| T-16 | Savings | Long text | The loan icon was thrown far from the name; long name | .row-name max 2 lines, icon margin tidied | fixed |

---

## 7. Progress table (update each time a block is done)

| Block | Items | Done | Open findings |
|---|---|---|---|
| Global static (G01–G27) | 27 | 24 | 0 |
| Automated inspection (R1–R12) | 12 | 7 | 4 |
| Page matrix (25 pages × 11 groups) | 275 | 0 (not filled per cell yet; 360px visual review: 20 of 25 pages, no new findings besides T-11–T-14) | 0 |
| Cross-page (X1–X10) | 10 | 0 | 0 |
| Final verification (V1–V8) | 8 | 0 | 0 |

---

## 8. Earlier audit results (before this checklist; not yet sufficient as evidence)

The manual audit on 2026-12-02 (see revision-log #137) already looked at most pages at 412px for crowding and links, and fixed: the Reports split, the pocket balance split, row limits, odd shortcuts, double headings, new tokens, need links, and the long-text CSS of the Log hero. **Those results do not automatically fill the cells above**: re-check with the section 0 protocol and record evidence.
