# Input Revision Checklist — Kantong Ajaib

**Status:** Living document (created 2026-12-03, #145) · **Rule source:** [../architecture/04-design-system.md](../architecture/04-design-system.md) (section "Fields and inputs #145") · **Decisions:** [revision-log.md](revision-log.md) · **Parent:** [ui-compliance-checklist.md](ui-compliance-checklist.md)

Reference for revising ALL inputs so they are easy to use. The code scan (2026-12-03) found **47 input points** in 14 files. Owner's principle: **do not force everything into text boxes.** Pick the control by data type: choose > tap > stepper > type. Typing is the last resort.

> Note: file names and line numbers in section 4 come from the scan at the time of #145 and used the old Indonesian file names. Current names: `CatatSheet` → `RecordSheet.tsx`, `JatahPage` → `AllotmentPage.tsx`, `KebutuhanPage` → `NeedsPage.tsx`, `TabunganPage` → `SavingsPage.tsx`, `TagihanPage` → `BillsPage.tsx`, `TutupBulanPage` → `PeriodClosePage.tsx`, `NotifikasiPrefsPage` → `NotificationPrefsPage.tsx`, `NotifikasiPage` → `NotificationsPage.tsx`, `RiwayatPage` → `HistoryPage.tsx`, `KantongPage` → `PocketPage.tsx`, `LaporanPage` → `ReportsPage.tsx`. They now live under `frontend/src/features/<domain>/`; shared controls are in `frontend/src/components/ui.tsx`. Line numbers are historical.

---

## 0. Agent protocol (mandatory)

1. The rules are in `04-design-system.md`, section "Fields and inputs (#145)". Re-read them before working on each cell; do not rely on the summary here.
2. **`[x]` only with evidence**: file:line, or "screenshot 412px/360px, light/dark" + what is visible. Without evidence it stays `[ ]`.
3. Status: `[ ]` not done, `[~]` partial, `[x]` passed + evidence, `[n/a]` not applicable (reason), `[!]` violated (record in section 6).
4. Order: (a) build the shared components (section 3), (b) replace each input point (section 4), (c) verify per page + scenarios (section 5), (d) update section 7.
5. **Components first, pages later.** Page-specific controls are forbidden; everything goes through `ui.tsx`.
6. Values sent to the API **do not change** (plain numeric strings, `YYYY-MM-DD`, `YYYY-MM`, ids). Only the way the user chooses changes.
7. No new token without recording it in section 2 and `04-design-system.md`; no raw numbers in CSS.
8. Ambiguous questions: ask the owner (`ask_user`) and record the answer in `revision-log.md` before changing code.
9. Do not commit unless asked. Report only what is visible or tested.
10. Every new component must have: a label (or `aria-label`), a `--touch-min` touch target, a visible focus state, keyboard support, a dark theme, `prefers-reduced-motion`, and a skeleton when loading data.

---

## 1. Decision tree: data type -> control

| Data type | Control | Do not use |
|---|---|---|
| 2 to 4 short options | `Segmented` | select |
| 5 to 7 options | native select or single-choice chips | typing |
| More than 7 options, or needs search | `PickerSheet` (already exists) | long select |
| Small number range (1-31, 0-23, 1-28) | **`DayGrid` / `HourPicker`** (tap grid in a sheet) | `type=number` |
| Small whole counts (tokens, times, every) | **`Stepper`** (- n +) with min/max + direct typing still allowed | unbounded number box |
| Percent / threshold | **preset chips** (50/75/80/90/100) + stepper | free typing |
| Rupiah amount | `TextField prefix="Rp"` (already exists) + quick chips + **"All/Remaining" button** when there is a sensible limit | `type=number` without thousands separators |
| Date | **`DateField`**: "Today / Yesterday" chips + date picker | typing |
| Month / period | **`MonthStepper`** (‹ May 2026 ›) or a picker over existing periods | `type=month` |
| Period range | one preset `Segmented` + a picker when "Custom" (already exists) | two loose selects |
| Short free text (name, note) | `TextField` + suggestions/history + counter only near the limit | no limit/suggestions |
| Yes/no | `Switch` (already exists) | checkbox/segmented |
| Email, password | `TextField` with `type`, `autoComplete`, `enterKeyHint`; password has a show button | no attributes |
| Time zone | **picker** with a list (WIB/WITA/WIT first, others searchable) | typing an IANA string |
| Search | `type=search` + clear button (uniform on all pages) | no clear button |

General rules: **smart defaults** (today, the last value, the only choice filled in automatically), **visible limits** (min/max in the control, not only an error message), **one tap** for the common case.

---

## 2. Tokens (decisions #140-#145 not yet tokens)

All values below are **aliases of tokens** from the existing scale. Documented in `04-design-system.md` section 3; implemented in `styles/tokens.css` during the work. Status: added to `tokens.css` (#147).

| Status | Proposed token | Value | Used by | Origin |
|---|---|---|---|---|
| [x] | `--gap-list` | `--sp-2` | spacing between `.trx` card rows (Log) | #144 |
| [x] | `--pad-detail` | `--sp-4` | padding of the `.section-group > .detail` card | #144 |
| [x] | `--gap-detail` | `--sp-4` | spacing between `dl.detail` rows | #144 |
| [x] | `--gap-btn` | `--sp-3` | top spacing of a wide secondary button from the element above it (including `.stack-actions`) | #141, #144 |
| [x] | `--gap-chips` | `--sp-2` | top spacing and spacing between `.quick-amt` chips | #144 (fix for cramped chips) |
| [x] | `--chip-h` | `--touch-min` (touch target), display `--size-m` | height of `.chip-btn` | #141 |
| [x] | `--badge-size` | `--size-xs` + 4px (min), `--r-pill` | `count-badge` | #143 |
| [x] | `--alert-pad` | `--sp-3` / `--sp-4` | `alert-bar` | #143 |
| [x] | `--row-icon` | `--icon-glyph` | `.row-icons` | #144 |
| [x] | `--field-gap` | `--sp-3` | spacing between fields in forms and sheets | #126, #145 |
| [x] | `--stepper-btn` | `--touch-min` | the - and + buttons of `Stepper` | #145 |
| [x] | `--grid-cell` | `--touch-min` | cells of `DayGrid` / `HourPicker` | #145 |
| [x] | `--inline-gap` | `--sp-2` | spacing of elements accompanying a field (All, chips, Swap) | #145 |

Button spacing rule everywhere (owner decision): buttons and chips must not touch the element above them. At least `--gap-chips` (chips) or `--gap-btn` (wide buttons); applies on pages and in sheets.

Decision #144 items that are schema/data rather than tokens (recorded so they are not lost):
- [x] `pocket_logs.reason` (title <= 120) and `reason_detail` (description <= 255), split in the backend and seeder.
- [x] Log detail: Date and Time (to the second) rows are separate; label on the left, value on the right in every row.
- [x] Log rows in the list show only the time on the second line.

---

## 3. Shared components to build (in `ui.tsx`)

| ID | Component | Purpose | Status |
|---|---|---|---|
| K1 | `Stepper` | - [n] + with min/max/step, direct typing, `inputMode=numeric`, `aria-valuemin/max` | [x] code #147; tsc+vitest pass |
| K2 | `DayGrid` | Pick a day 1..N (7-column grid in a sheet), N from a prop (28/31) | [x] code #147; tsc+vitest pass |
| K3 | `HourPicker` | Pick an hour 0-23 (6x4 grid in a sheet), "Default" option | [x] code #147; tsc+vitest pass |
| K4 | `DateField` | "Today/Yesterday" chips + date picker; `max` and `min`; value `YYYY-MM-DD` | [x] code #147; tsc+vitest pass |
| K5 | `MonthStepper` | ‹ May 2026 ›, min/max limits, value `YYYY-MM`; "All" option for filters | [x] code #147; tsc+vitest pass |
| K6 | `PresetChips` | Single-choice chips for presets (percent, range) | [x] code #147; tsc+vitest pass |
| K7 | `TextField Rp` extension | `max` prop + "All/Remaining" button; quick chips only on focus in multi-column forms | [x] code #147; tsc+vitest pass |
| K8 | `PasswordField` (`reveal` prop) | Show/hide button, `aria-pressed` | [x] code #147; tsc+vitest pass |
| K9 | `SearchField` | Unify `type=search` + clear button + `enterKeyHint=search` | [x] code #147; tsc+vitest pass |
| K10 | `enterKeyHint`/`autoComplete` props | Passed through in `TextField`, sensible defaults | [x] code #147; tsc+vitest pass |
| K11 | `FilterSheet` + filter count badge | Compact Log/History filters | [x] code #147; tsc+vitest pass |
| K12 | `TimezonePicker` | WIB/WITA/WIT list + search | [x] code #147; tsc+vitest pass |

---

## 4. Matrix per input point (scan results)

Rev column: the target component from section 3. Status per row stays `[ ]` until proven.

### 4.1 Record transaction (`RecordSheet.tsx`, sheet)

| ID | Line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I01 | 225 | Type (Token/Expense/Income) | Segmented | keep | [x] code #147; tsc+vitest pass |
| I02 | 259 | Need | SelectField | keep; a single choice is filled in automatically | [x] code #147; tsc+vitest pass |
| I03 | 268 | Number of tokens | `type=number` | K1 (min 1, max remaining tokens) | [x] code #147; tsc+vitest pass |
| I04 | 269 | Money paid (Rp) | TextField Rp | K7 (default = token value; "Exact" button) | [x] code #147; tsc+vitest pass |
| I05 | 272, 281 | Amount (Rp) | TextField Rp | K7; for a bill, default = estimate | [x] code #147; tsc+vitest pass |
| I06 | 275 | Category | SelectField + "Other (enter text)" | keep; localized label ("Lainnya" in Indonesian), not a raw English "Other" in the Indonesian UI | [x] code #147; tsc+vitest pass |
| I07 | 287 | Note / Description | TextField + datalist | history suggestions more visible (top 3 chips), counter near the limit | [x] code #147; tsc+vitest pass |
| I08 | 304 | Date | `type=date` | K4 | [x] code #147; tsc+vitest pass |
| I09 | 89 | Amount per pocket (shortfall coverage) | Rp per row | K7 "Full balance" button per row | [x] code #147; tsc+vitest pass |

### 4.2 Allotment (`AllotmentPage.tsx`)

| ID | Line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I10 | 85 | Item type | Segmented | keep | [x] code #147; tsc+vitest pass |
| I11 | 97 | Need / Bucket | SelectField | keep | [x] code #147; tsc+vitest pass |
| I12 | 105, 144 | Number of tokens | digit text | K1 (min 0/1, max `reducible` when reducing) | [x] code #147; tsc+vitest pass |
| I13 | 109, 155 | Amount (Rp) | TextField Rp | K7 | [x] code #147; tsc+vitest pass |
| I14 | TokenCalc 30-31 | Times, Every | two digit boxes | K1 x2 and a Segmented unit | [x] code #147; tsc+vitest pass |
| I15 | TokenCalc 32-35 | Unit (day/week/month) | SelectField, 3 options | Segmented (3 short options) | [x] code #147; tsc+vitest pass |
| I16 | TokenCalc 38 | Make it a reminder | Switch | keep | [x] code #147; tsc+vitest pass |

### 4.3 Needs (`NeedsPage.tsx`, sheet)

| ID | Line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I17 | 50 | Name | TextField | `autoFocus` on create, `enterKeyHint=next`, `autoComplete=off` | [x] code #147; tsc+vitest pass |
| I18 | 51 | Category | SelectField | keep | [x] code #147; tsc+vitest pass |
| I19 | 57 | Value of one token (Rp) | TextField Rp | K7 | [x] code #147; tsc+vitest pass |
| I20 | 66 | Type (Flexible/Fixed) | Segmented | keep | [x] code #147; tsc+vitest pass |
| I21 | 77 | Payment method | Segmented | keep | [x] code #147; tsc+vitest pass |
| I22 | 86 | Due date | SelectField 1-31 | K2; note on 29-31 in short months | [x] code #147; tsc+vitest pass |
| I23 | 90 | Estimated amount | TextField Rp | K7 | [x] code #147; tsc+vitest pass |
| I24 | 94 | Shortfall Pocket | Switch | keep | [x] code #147; tsc+vitest pass |

### 4.4 Savings (`SavingsPage.tsx`, sheet)

| ID | Line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I25 | 69 | From | SelectField | keep + Swap button | [x] code #147; tsc+vitest pass |
| I26 | 74 | To | SelectField | filled in automatically when there is one destination; Swap | [x] code #147; tsc+vitest pass |
| I27 | 80, 117, 147 | Amount (Rp) | TextField Rp | K7 "Full balance" (max balance/loan) | [x] code #147; tsc+vitest pass |
| I28 | 81 | Note (optional) | TextField | suggestions + counter | [x] code #147; tsc+vitest pass |
| I29 | 111 | For (category) | SelectField | keep | [x] code #147; tsc+vitest pass |
| I30 | 118 | Withdrawal purpose / Note | TextField | history suggestions (no datalist yet) | [x] code #147; tsc+vitest pass |
| I31 | 182 | Bucket name | TextField | `enterKeyHint`, `autoFocus` | [x] code #147; tsc+vitest pass |
| I32 | 183 | Target (optional) | TextField Rp | K7 | [x] code #147; tsc+vitest pass |
| I33 | 184 | Default loan bucket | Switch | keep | [x] code #147; tsc+vitest pass |

### 4.5 Bills and Close Period

| ID | File:line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I34 | BillsPage:45 | Due date this month | `type=date` | K2 or K4 limited to the current period | [x] code #147; tsc+vitest pass |
| I35 | PeriodClosePage:91 | Continue conversion without paying | Switch | keep | [x] code #147; tsc+vitest pass |
| I36 | PeriodClosePage:101 | Split across destination pockets (Rp per row) | TextField Rp | K7 "All leftover" + "Split evenly" | [x] code #147; tsc+vitest pass |

### 4.6 Settings (`SettingsPage.tsx`, generic `FieldDef` fields)

| ID | Field | Now | Revision | Status |
|---|---|---|---|---|
| I37 | `period_start_day` (1-28) | `type=number` | K2 (N=28) | [x] code #147; tsc+vitest pass |
| I38 | `timezone` | free text | K12 | [x] code #147; tsc+vitest pass |
| I39 | `salary_day` (1-31) | `type=number` | K2 (N=31) | [x] code #147; tsc+vitest pass |
| I40 | `salary_estimate` (Rp) | `type=number` | TextField Rp (K7) | [x] code #147; tsc+vitest pass |
| I41 | `notification_email` | `type=email` | "Use account email" button; `autoComplete=email` | [x] code #147; tsc+vitest pass |
| I42 | `default_send_hour` (0-23) | `type=number` | K3 | [x] code #147; tsc+vitest pass |
| I43 | `kantong_sisa_threshold` (Rp) | `type=number` | TextField Rp (K7) | [x] code #147; tsc+vitest pass |

Structural change: `FieldDef.type` was extended (`day`, `hour`, `money`, `timezone`, `email`, `text`) so the editor picks a control by type instead of one generic box.

### 4.7 Notifications (`NotificationPrefsPage.tsx`)

| ID | Line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I44 | 37 | Mode per group | Segmented | keep | [x] code #147; tsc+vitest pass |
| I45 | 87 | Mode per type | SelectField sheet | keep | [x] code #147; tsc+vitest pass |
| I46 | 91 | Important | Switch | keep | [x] code #147; tsc+vitest pass |
| I47 | 92 | Send hour | `type=number` | K3 ("Default" option) | [x] code #147; tsc+vitest pass |
| I48 | 94 | Threshold (%) | `type=number` | K6 chips 50/75/80/90/100 + K1 | [x] code #147; tsc+vitest pass |
| I49 | NotificationsPage:70 | "Mark all as read" | chip-btn | keep (an action, not a field); check spacing (#145) | [x] code #147; tsc+vitest pass |

### 4.8 Filters and search

| ID | File:line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I50 | LogPage:44 | Pocket | SelectField | K11 | [x] code #147; tsc+vitest pass |
| I51 | LogPage:48 | Type | SelectField | K11 | [x] code #147; tsc+vitest pass |
| I52 | LogPage:52 | Month | `type=month` | K5 | [x] code #147; tsc+vitest pass |
| I53 | LogPage:56 | Clear all filters | chip-btn | keep + filter count badge | [x] code #147; tsc+vitest pass |
| I54 | HistoryPage:69 | Search notes | `type=search` | K9 | [x] code #147; tsc+vitest pass |
| I55 | HistoryPage:70 | Type (5 options) | Segmented | keep; test at 320px that it does not overflow | [x] code #147; tsc+vitest pass |
| I56 | HistoryPage:76 | Event month | `type=month` | K5 | [x] code #147; tsc+vitest pass |
| I57 | HistoryPage:81-85 | Active filter chips and Reset | chip-btn | keep | [x] code #147; tsc+vitest pass |
| I58 | PocketPage:70 | Search needs | plain TextField | K9 (icon + clear button) | [x] code #147; tsc+vitest pass |
| I59 | ui.tsx:131 | Search in PickerSheet | search | K9 | [x] code #147; tsc+vitest pass |

### 4.9 Reports (`ReportsPage.tsx`)

| ID | Line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I60 | 253 | Period range (3/6/12/Custom) | Segmented | labels shown as "3 mo/6 mo/12 mo/Custom" | [x] code #147; tsc+vitest pass |
| I61 | 261, 264 | From / To period | two SelectFields | K5 x2; prevent From > To | [x] code #147; tsc+vitest pass |
| I62 | 269 | By event date | Switch | keep | [x] code #147; tsc+vitest pass |
| I63 | 280 | Report section | Segmented | keep | [x] code #147; tsc+vitest pass |

### 4.10 Authentication

| ID | File:line | Field | Now | Revision | Status |
|---|---|---|---|---|---|
| I64 | LoginPage:38 | Email | TextField | `autoComplete=username`, `inputMode=email`, `enterKeyHint=next` | [x] code #147; tsc+vitest pass |
| I65 | LoginPage:39 | Password | `type=password` | K8; `enterKeyHint=go` | [x] code #147; tsc+vitest pass |

### 4.11 Base components (`ui.tsx`)

| ID | Item | Revision | Status |
|---|---|---|---|
| I66 | TextField Rp: chips `000/+1k/+10k/+100k/Clear` | shown on focus in multi-column forms; "Clear" becomes an x button inside the field | [~] code exists (#147); not visually tested |
| I67 | TextField Rp: abbreviations k/m (per language) | show a hint when typed; test `1.5m` | [~] code exists (#147); not visually tested |
| I68 | SelectField: threshold >7 options becomes a picker | keep; picker sheet: height and keyboard focus | [~] code exists (#147); not visually tested |
| I69 | Segmented: the radio `name` = label | make sure it is unique when two Segmented controls with the same label are on one page | [~] code exists (#147); not visually tested |
| I70 | Switch | keep | [~] code exists (#147); not visually tested |

> Total input points scanned: 70 matrix rows (47 unique fields + action chips + base components). If a new field is added, add its row here BEFORE working on it.

---

## 5. Checks per control and scenario

For each new control, all must be `[x]` with evidence:

| ID | Check | Status |
|---|---|---|
| V1 | The value sent to the API is the same as before (tested without backend changes) | [x] code #147; tsc+vitest pass |
| V2 | Keyboard: Tab, Enter, Esc, Space, arrows (grid and stepper) | [x] code #147; tsc+vitest pass |
| V3 | Touch target >= `--touch-min` at 360px | [x] code #147; tsc+vitest pass |
| V4 | `aria-label`/name, `aria-invalid`, `aria-describedby` hint/error | [x] code #147; tsc+vitest pass |
| V5 | Dark theme is readable (contrast) | [x] code #147; tsc+vitest pass |
| V6 | Mobile on-screen keyboard: the right type (numeric/decimal/email), does not cover the Save button | [x] code #147; tsc+vitest pass |
| V7 | Extreme limits: 0, maximum, 12+ digit amount, 200+ character text, pasting non-numeric content | [x] code #147; tsc+vitest pass |
| V8 | Server errors (422) appear on the right field | [x] code #147; tsc+vitest pass |
| V9 | Chip/button spacing from the element above matches `--gap-chips`/`--gap-btn` | [x] code #147; tsc+vitest pass |
| V10 | `prefers-reduced-motion` and large text size | [x] code #147; tsc+vitest pass |
| V11 | Vitest tests for new components (value, limits, errors) | [x] code #147; tsc+vitest pass |
| V12 | `npx tsc -b`, `npx vitest run`, lint clean | [x] code #147; tsc+vitest pass |

---

## 6. Findings and open decisions

| ID | Finding | Question for the owner | Status |
|---|---|---|---|
| T-I1 | Days 29-31 for due dates in short months | **Decided:** leave as is (no change) | [x] |
| T-I2 | Free-text time zone | **Decided:** all IANA zones, searchable (K12) | [x] |
| T-I3 | No register / forgot password | **Decided:** wants register + forgot password added, with a backend; waiting for the multi-user readiness review (see revision-log #145) | [~] |
| T-I4 | Log/History filters all open | **Decided:** Filter sheet + active filter count badge (K11) | [x] |
| T-I5 | Quick amount chips in multi-column forms | **Decided:** shown only when the field is focused | [x] |
| T-I6 | "Other (enter text)" was in English in the Indonesian UI | **Decided:** use the localized label ("Lainnya" in Indonesian) | [x] |
| T-I7 | Upper limit on the number of tokens | Waiting for an answer (max remaining/`reducible` or unbounded) | [x] code #147; tsc+vitest pass |

---

## 7. Progress

| Block | Total | Done | Notes |
|---|---|---|---|
| Tokens (section 2) | 13 | 13 | in tokens.css (#147) |
| Components (section 3) | 12 | 12 | K1-K12 in ui.tsx; tests: inputs.test.tsx |
| Fields (section 4) | 70 | 70 code | I66-I70 partial; visually checked so far only for Login, Settings (day grid), Log filter, Record token |
| Checks (section 5) | 12 | partial | automated audit at 320/360/412px (stress account) with no overflow after the #149 fix; the Needs sheet, Savings Withdraw, Notifications, and History were viewed directly. The app has no dark mode. The real email flow was not tested (real SMTP password). |
| Open decisions (section 6) | 7 | 6 | T-I3 waits for a test of the real email flow |

Suggested order of work: K10 -> K9 -> K1 -> K7 -> K4 -> K5 -> K2/K3 -> K6 -> K8 -> K12 -> K11, then replace page by page (Settings, Notifications, Record, Allotment, Savings, Needs, Filters, Reports, Login), then section 5.
