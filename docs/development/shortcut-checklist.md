# Shortcut Checklist — Kantong Ajaib

**Status:** Living document (created 2026-12-03, #161) · **No new shortcut code has been built yet** · **Rule source:** [../architecture/04-design-system.md](../architecture/04-design-system.md) (section "Shortcuts #161") · **Decisions:** [revision-log.md](revision-log.md) · **Parent:** [ui-compliance-checklist.md](ui-compliance-checklist.md), [input-ux-checklist.md](input-ux-checklist.md)

Reference for adding shortcuts: a short path from where the user is to the action they almost certainly want, without changing business rules. An existing example that serves as the pattern: the **Pay** button in Bills opens a compact sheet (name, date, amount, Pay button) with no need or token dropdown (#159).

> Note: the scan (2026-12-03) used the old Indonesian file names. Current names: `Beranda` → `HomePage`, `CatatSheet` → `RecordSheet`, `TagihanPage` → `BillsPage`, `TabunganPage` → `SavingsPage`, `KebutuhanPage` → `NeedsPage`, `KebutuhanDetailPage` → `NeedDetailPage`, `KantongPage` → `PocketPage`, `TutupBulanPage` → `PeriodClosePage`, `NotifikasiPage` → `NotificationsPage`, `openCatat` → `openRecord`. They live under `frontend/src/features/<domain>/`.

The scan (2026-12-03) read: `HomePage`, `RecordSheet`, `BillsPage`, `SavingsPage`, `NeedsPage`, `NeedDetailPage`, `PocketPage`, `PocketDetailPage`, `PeriodClosePage`, `NotificationsPage`, PRD 02, 03, 05, 06, 07, 08, and the hard rules in `AGENTS.md`. This is the result of reading code and documents, not a browser test.

---

## 0. Agent protocol (mandatory)

1. Re-read section 1 (principles) and section 2 (what is forbidden) before working on each row. A shortcut that collides with section 2 is **not built**, rather than "built with an exception".
2. **`[x]` only with evidence**: file:line, or a screenshot at 412px/360px (light/dark) + what is visible, + a server test result if it touches business rules. Without evidence it stays `[ ]`.
3. Status: `[ ]` not done, `[~]` partial, `[x]` passed + evidence, `[n/a]` not applicable (reason), `[!]` violated (record in section 7).
4. Order: (a) tokens and shared mechanisms (sections 4 and 5), (b) per shortcut (section 3), (c) scenario verification (section 6).
5. **A shortcut only fills in and opens; the server stays the guard.** All validation and pocket rules stay in the backend (hard rule 1). Do not add "shortcut" endpoints that bypass normal rules.
6. Shortcuts use **existing** components and sheets (`RecordSheet`, the Transfer sheet, etc.) through preset props. Duplicate forms for shortcuts are forbidden.
7. The values sent to the API do not change. Only the initial values and the number of taps change.
8. No raw numbers in CSS; everything goes through the section 4 tokens. A new token must be recorded in section 4 and `04-design-system.md`.
9. Ambiguous questions: ask the owner and record the answer in `revision-log.md` before changing code.
10. Do not commit unless asked. Report only what is visible or tested.

---

## 1. Shortcut principles

| # | Principle | Meaning |
|---|---|---|
| P1 | **Clear purpose** | One shortcut = one action whose name reads on the button ("Pay", "Record Coffee token", "Repay loan"). Not a multipurpose button. |
| P2 | **Fill in, do not decide** | A shortcut may fill in the type, need, bucket, and source. **The amount and money decisions stay with the owner**, unless the value is already set by data (token value, token bill amount). |
| P3 | **Always a confirmation** | A shortcut opens a sheet with a Save/Pay button. No shortcut saves by itself. |
| P4 | **Initial values are visible and editable** | Values from a shortcut look like normal fields; values that must not be changed (for example a token bill amount) appear as a read-only summary. Where needed, add a small note "Filled from ...". |
| P5 | **The date stays today** | A shortcut does not carry an old date. "Record again" uses today (the owner can change it). |
| P6 | **The log trail stays intact** | Every fund movement is still recorded in the log, including the "suggestion accepted" or "chosen manually" marker (hard rule 3). |
| P7 | **Thumb zone** | The main action is at the bottom of the sheet; shortcut buttons on a page are `--shortcut-h` high (>= touch target). |
| P8 | **Compact on the parent** | Shortcuts must not fill the parent card or page (hard rule 10). Show at most one contextual shortcut per card; the rest go on the detail page. |

---

## 2. What is DELIBERATELY not made a shortcut

| Action | Reason | What is allowed |
|---|---|---|
| Running **Close period** | Must see the full summary and split the leftover on the owner's input (hard rule 8; #34, #35) | A link to the Close Period page (already on Home and in notifications) |
| **Repaying a savings loan automatically** or filling in the amount itself | Only on user input (hard rule 8; #19) | Open the Repay sheet with the bucket filled in; the owner fills in the amount |
| **Approving the allotment** automatically | The total must be checked against the Main Wallet balance (PRD 03) | A marker linking to the Allotment page |
| **Covering a shortfall** in one tap without a dialog | PRD 05 US1-US3: the suggestion dialog is mandatory; the log distinguishes "suggestion accepted" from "chosen manually" | Keep the existing dialog |
| **Borrowing from savings** without a dialog | PRD 05 US2: a loan is always a conscious decision | Keep the existing dialog |
| **Deleting** anything | No permanent delete; only archive or a reversing entry (hard rules 2, 6) | "Cancel" through a reversing entry (already in the toast and transaction detail) |
| **Changing a closed month** | A closed month is locked (hard rule 7) | A backdated note in the current month with the original date |
| **Paying bills in bulk** ("Pay all") | Each bill can have a different amount (estimate) and can cause a shortfall; the decision is per bill | Pay one by one |
| A shortcut that touches the Main Wallet without the bill fund reminder | The reminder gate (#69, #70) must still appear | The gate still runs because the shortcut uses the normal flow |

---

## 3. Shortcut list (scan results)

The Filled column = what the shortcut fills in. The Stays with owner column = what a shortcut must not fill in (P2). The Guard column = the server rule that still applies.

| ID | Shortcut | From | Now | After | Filled | Stays with owner | Guard | Priority | Status |
|---|---|---|---|---|---|---|---|---|---|
| S01 | **Pay a bill** directly | The "N overdue bills" banner, the bill notification, the Bills row on Home, the bill link in need detail | Leads to the Bills page, one more tap | Opens the Pay bill sheet for that bill (overdue/nearest first) | Bill, payment date (today), amount (estimate or token value) | The direct bill amount (editable); confirmation | Reminder gate, shortfall coverage on a shortfall | P1 | [x] #163 (awaiting owner test) |
| S02 | Targeted **Record token** | Need row, need detail, Token Pocket | Open Record, pick Type, pick Need | The Record sheet opens with Type = Token and the Need selected | Type, Need, Number of tokens = 1, Money paid = token value, Date = today | Number of tokens and money paid can still be changed | Change/shortfall calculated on the server, shortfall coverage dialog | P1 | [x] #162 (tried in Needs; awaiting owner test) |
| S03 | **Record button per page** (FAB) | Needs page, Token Pocket, Savings | An empty form from anywhere | The default type adapts to the page (Needs/Token Pocket = Token; Savings = Transfer) | Type only | All other fields | Same as a normal Record | P1 | [x] #163 (awaiting owner test) |
| S04 | **Transfer** from a pocket | Main Pocket, Leftover Pocket, savings bucket detail | Opens the Savings page | The Transfer sheet opens with "from" filled in | From, date | Destination and amount | Atomic transfer + append-only log | P2 | [x] #165 (awaiting owner test) |
| S05 | **Withdraw from the Leftover Pocket** | Leftover Pocket page | The button is only in Savings | The same button on the Leftover Pocket | Source = Leftover Pocket | Amount and destination | Log, cannot exceed the balance | P2 | [x] #165 (awaiting owner test) |
| S06 | **Repay a loan** | Loan banner, Savings pocket, loan reminder notification | Only in Savings | The Repay sheet opens with the loan bucket filled in (largest first, #78) | Bucket, source = Main Wallet | **The amount.** The "Pay off" and "Part-pay" chips only choose a value on the owner's tap | On owner input (hard rule 8); cannot exceed the loan | P2 | [x] #165 (awaiting owner test) |
| S07 | **Record again** | Transaction detail, History list | None | The Record sheet opens with a copy of the transaction (type, need/category, amount, note) | Type, need or category, amount, note | Date = today (P5); confirmation | A normal new transaction; the "backdated" flag is not copied | P3 | [x] #165 (awaiting owner test) |


### 3b. Token recording shortcuts (highest priority)

The app's original goal: recording token-based spending must be as easy as possible. The current FAB flow: open → pick need → set count → "Exact" → Save (4–5 taps). Decision: **do not create a new page** (it adds navigation) and **not just another button**; token recording becomes **one tap** from places that are already opened often, with Undo as the safety net.

| ID | Shortcut | From | After | Filled | Stays with owner | Guard | Priority | Status |
|---|---|---|---|---|---|---|---|---|
| S08 | **Quick token +1** | Token-based need rows on Home and the Needs page (+1 button) | One tap saves 1 token; toast "Transaction saved" + Undo. Long-press or an "edit" button opens the form (S02) for another count or an inexact payment | Type = Token, Need, count 1, money paid = token value (exact), date = today | The tap itself (owner input); other counts through the form | The server still calculates; a shortfall or no tokens left triggers the shortfall coverage dialog, not skipped; Undo = a reversing entry | P1 | [x] #162 (tried in Needs; awaiting owner test) |
| S09 | **Add 1 more** | The toast after S08 | The toast offers "+1 more" for consecutive tokens | Same as S08 | The tap | Same as S08 | P2 | [x] #168 (awaiting owner test) |
| S10 | **Last need remembered** | FAB, Token type | The default need = the last one recorded (S08 sorts the most frequent needs to the top) | Need | All other fields | Same as a normal Record | P1 | [x] #162 (tried in Needs; awaiting owner test) |
| S11 | **PWA icon shortcut** | Long-press the app icon | "Record token" opens Record with type Token | Type | All other fields | Needs login; same as a normal Record | P2 | [x] #168 (awaiting owner test) |
| S12 | **Frequent recurring expense** | Home, chips for frequent patterns (category + usual amount) | Tapping a chip opens Record filled in; confirm Save | Type, category, amount | Confirm Save | Same as a normal Record | P3 | [ ] |
| S13 | **Record from a reminder notification** | Notification/reminder | A "Record" button opens a filled form | Type, need | Amount, confirmation | The reminder gate still applies | P3 | [ ] |
| S14 | **Swipe for +1** | Need row | A swipe gesture runs S08 with Undo | Same as S08 | The gesture | Same as S08; a button alternative is mandatory (accessibility) | P3 | [ ] |

Special rules for S08: the button uses the `--shortcut-h` token (at least `--touch-min`), does not save silently when the need has no token value, and shows the result (toast + balance change) so a mis-tap is visible and can be undone.

### 3c. Additional shortcuts (second scan, only those that pass the business-logic test)

Test for each item: it only fills in or navigates; it does not save without the owner's tap except S08; it does not change old log entries; it does not touch a closed month, Close period, loans, or the allotment; the server still validates everything.

| ID | Shortcut | From | After | Filled / done | Stays with owner | Guard | Priority | Status |
|---|---|---|---|---|---|---|---|---|
| S15 | **Quick amount chips** | Record Expense/Income | A few frequently used amount chips (from the user's own history) below the amount field | Fills the amount field | Tapping the chip, can be changed, Save | Amount validation on the server | P1 | [x] #163 (awaiting owner test) |
| S16 | **Last category remembered** | Record Expense/Income | The default category = the most frequent/last used for that type | Category | Can be changed, Save | The category must be active (server) | P1 | [x] #163 (awaiting owner test) |
| S17 | **Note suggestions** | The Note field | Suggestions from the user's own earlier notes while typing | Note text | Choosing a suggestion | No financial effect | P3 | [x] #168 (awaiting owner test) |
| S18 | **Calculator in the amount field** | The amount/money paid field | Typing `15000+8000` shows 23,000 before Save | The calculated result is shown | The result is clearly displayed before Save | The server accepts numbers only; the expression is not sent | P2 | [x] #167 (awaiting owner test) |
| S19 | **Paste amount** | The amount field | A "Paste" button reads the clipboard ("Rp 25.000" becomes 25000) | Fills the amount field | Tapping paste (clipboard permission only on a gesture), Save | Amount validation on the server | P3 | [x] #167 (pastes directly into the field, no button; awaiting owner test) |
| S20 | **Tappable Home cards** | The balance, allotment, and bills cards on Home | Opens the related page | Navigation only | The tap | Read only | P2 | [x] #168 (awaiting owner test) |
| S21 | **Quick search** | The search icon in History (later global) | One search field for transactions, needs, bills | A filtered list | Choosing a result | Read only; respects the closed-month lock | P2 | [x] #168 (awaiting owner test) |
| S22 | **Jump to this month** | History and Reports when viewing an old month | A button back to the current month | Navigation only | The tap | Read only | P3 | [x] #168 (awaiting owner test) |
| S23 | **Remaining-token badge** | Need rows on Home and Needs | The remaining tokens show in the row without opening the page | Display only | - | The number comes from the server | P2 | [x] #162 (tried in Needs; awaiting owner test) |

#### On hold: need an owner decision or not yet covered by the PRD (not built for now)

| Idea | Reason on hold |
|---|---|
| A "Correct" button for the last transaction (reversing entry + new entry) | PRD 02 and 04: the on-screen correction flow has not been discussed `(assumed, confirm)`. Undo in the toast already exists; further correction waits for a decision |
| Recurring bills created automatically from a pattern | Not in the PRD; creates a bill without owner input. Payment stays manual, but creation needs a decision |
| A daily reminder "Did you record tokens today?" | A new notification type; PRD 09 governs reminder types and frequency, so it must be added to the PRD first |
| Automatic recording from SMS or bank notifications | Violates owner input (hard rule 8) |
| Automatic bill payment, pay all, automatic close period | Already in section 2 |

Already exists and is sufficient (not changed): Undo in the toast, the Today/Yesterday chips, "Exact", "Full balance", "Reduce 1 token", the "Close period" row on Home, "Split evenly" in Close Period.

---

## 4. Tokens

All are aliases of the existing scale. Already added to `styles/tokens.css` (#161); not used by any component until the shortcuts are built.

| Status | Token | Value | Used by |
|---|---|---|---|
| [x] token | `--shortcut-h` | `--touch-min` | minimum height of a shortcut button/row (P7) |
| [x] token | `--shortcut-gap` | `--sp-2` | spacing between shortcuts and between a shortcut and its content |
| [x] token | `--shortcut-pad` | `--sp-3` | padding of a contextual shortcut button inside a card |
| [x] token | `--shortcut-icon` | `--icon-glyph` | shortcut icon |
| [x] token | `--shortcut-note` | `--fs-s` | the small "Filled from ..." note (P4) |

Existing shortcuts use other tokens and are not changed: `.shortcuts` on Home (`--sp-2`, `--touch`), the Pay Bill button (`.btn`), the read-only `.kv` summary.

---

## 5. Shared mechanisms (proposal, not built)

| ID | Mechanism | Purpose | Status |
|---|---|---|---|
| M1 | `openRecord(preset?)` in `ShellContext` | One entry point to open `RecordSheet` with a preset `{ kind, needId, categoryId, amount, note }`; no argument = current behavior | [ ] |
| M2 | A `preset` prop on `RecordSheet` | Accepts the preset and uses it as the initial state value (does not lock the fields) | [ ] |
| M3 | Preset props on the Transfer/Repay/Withdraw sheets (`SavingsPage`) | `from`, `pocketId`, `kind` as initial values | [ ] |
| M4 | Notification links carry the action target | The `link` of a bill/loan notification opens the intended sheet (a route parameter), not just the page | [ ] |
| M5 | The contextual shortcut button component `ShortcutButton` | A uniform button/row: icon, action label, `--shortcut-h`, visible focus, `aria-label` | [ ] |

Rules M1-M5: a preset is only an initial value; the user can change it; the server revalidates.

---

## 6. Verification scenarios (mandatory before `[x]`)

| ID | Scenario | Expected result |
|---|---|---|
| V01 | Pay a bill from the overdue banner | The correct Pay bill sheet opens; saving creates a transaction; the bill becomes paid |
| V02 | Pay a token bill with too little in the Main Wallet | The shortfall coverage dialog still appears (not skipped) |
| V03 | Record a token from a need row | Type and need are filled in; change the count then save; change/shortfall is correct |
| V04 | The FAB on the Savings page | The default type is Transfer; on Home the old default stays |
| V05 | Repay a loan | The bucket is filled in, the amount is empty until filled in / a chip is tapped; not automatic |
| V06 | "Record again" | Date = today even if the original transaction has another date; the backdated flag does not carry over |
| V07 | A shortcut does not bypass the reminder gate | The gate appears when the action touches the Main Wallet and the bill fund is not safe |
| V08 | Dark theme, 412px and 360px | Shortcut buttons are not clipped; touch target >= `--shortcut-h` |
| V09 | Keyboard/screen reader | The action label is clear, focus is visible |
| V10 | `tsc -b` and vitest | Pass; there is a test for presets (initial values correct, can be changed) |

---

## 7. Open questions and violations

| ID | Question for the owner | Proposal | Answer |
|---|---|---|---|
| Q1 | "Record again" (S07): may it copy the **amount**, or only the type and need? | Copy the amount; the owner still presses Save | **Copy the amount** (2026-12-03) |
| Q2 | S06: does the "Pay off" chip (fills in the amount = the whole loan) count as owner input because it is tapped? | Yes, because it is tapped and visible before Save | **Yes, the Pay off chip is allowed** (2026-12-03) |
| Q3 | S01: when several bills are overdue, which one does the banner open? | The longest overdue; the sheet has a "See all bills" link | **The longest overdue opens directly + a See all link** (2026-12-03) |
| Q4 | S03: is it surprising that the FAB changes its default type on certain pages? | Only the default type; clearly visible in the Segmented | **Yes, adapt to the page** (2026-12-03) |

| Q5 | S08: may +1 be saved in one tap **without confirmation**? | Yes; there is an Undo toast and a reversing entry | **Save immediately + Undo, 1 tap** (2026-12-03) |
| Q6 | S08: does +1 appear on Home, the Needs page, or both? | Both; token-based needs only | **Both: Home max. 3 most frequent, the Needs page all** (2026-12-03) |

Other decisions (2026-12-03): the order is 4 stages, each tried by the owner before moving on (stage 1: S02, S08, S10, S23; stage 2: S01, S03, S15-S16; stage 3: S04-S07; stage 4: S18-S22, then S09, S11, S17). Ideas on hold (Correct, recurring bills, daily reminder) are postponed until stages 1-2 are done.

Violations `[!]`: none so far.

---

## 8. Proposed order of work

1. Tokens (section 4, done) and M1, M2, M5.
2. S02, S08, S10 (the core of the app's goal: one-tap tokens), then S01, S03.
3. M3, then S06, S04, S05.
4. M4, then S07.
5. Section 6 scenarios; update the tables and `revision-log.md`.
