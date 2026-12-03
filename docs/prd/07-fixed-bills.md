# PRD: Fixed Bills

**Status:** Draft (awaiting owner review) · **Source:** Specification section 11 (and #27–#29, #46, #69, #70) · **Release:** 2 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** Fixed bills (rent, electricity, instalments) are large and fall due on specific dates. The money for them must not be eaten by a shortfall unnoticed, but the owner does not want the money held back or recorded automatically.
**Proposed Solution:** Fixed bills as a need type with two pay methods (direct or via token), manual recording at the due date, and a "bill fund" that raises a reminder before the Main Wallet money drops below it.
**Success metrics trail:** no metrics are defined yet.

## 2. User Stories & Acceptance Criteria

**US1 — Setting up fixed bills**
As the money's owner, I want to mark a need as a fixed bill and choose how it is paid, so it matches how I pay.

- [ ] A need of type **fixed** has two pay methods chosen per need: **direct from the Main Wallet** (`direct`) or **via token** (`token`) (resolved 2026-12-01, #27).
- [ ] A fixed bill has a due date, and may have an estimated amount (optional) (#29, #69). Its fields are managed in module 01.
- [ ] The due date is a calendar date; a bill falls in a period when that date lies within the current period (resolved 2026-12-01, #79). Example: period 25 January to 24 February; Rent on the 5th falls on 5 February, Electricity on the 28th falls on 28 January.
- [ ] The owner may change the due date for one period only; master data does not change (#79) `(assumed, confirm: recorded in the log)`.
- [ ] The 29th, 30th, or 31st in a shorter month falls on the last day of that month `(assumed, confirm)`.
- [ ] Directly paid fixed bills do not count toward the token allotment total (#27).

**US2 — Paying a direct fixed bill**
As the money's owner, I want to record the payment of a fixed bill at its due date with the actual amount, so bills that vary (e.g. electricity) are not a problem.

- [ ] **Manual** recording at the due date, with the amount entered freely each time; there is no automatic or scheduled recording (#28).
- [ ] The payment is of type **Expense** from the Main Wallet with the related category (e.g. Rent), recorded in the log (#27, #28).
- [ ] If the Main Wallet balance is short, the shortfall coverage dialog appears (module 05, #68); a real payment can always be recorded.
- [ ] Once recorded, the bill is considered **paid** for the current period `(assumed, confirm: there is an Expense payment for that need in the current period)`.

**US3 — Paying a fixed bill via token**
As the money's owner, I want certain fixed bills to be part of the token allotment, so the money is already set aside from the start of the period.

- [ ] An allotment of **1 token per period** worth the bill amount, with its own pocket (#27, #16, #17).
- [ ] The payment is recorded as token usage (module 04).
- [ ] If a token-paid bill is unpaid at Period Close, Period Close warns and the owner chooses to pay first or continue with the conversion, which is flagged in the summary (resolved 2026-12-01, #80); detailed in module 08. (The API refuses to close while token bills are unpaid unless the conversion is approved: `period.unpaid_token_bills`.)

**US4 — Bill fund and reminder**
As the money's owner, I want to be reminded before money likely meant for bills decreases, so I decide consciously without the money being held back.

- [ ] The **bill fund** = the sum of the estimated amounts of all directly paid fixed bills of the current period that are unpaid (resolved 2026-12-01, #69).
- [ ] The money is **not held back**: the whole Main Wallet balance remains free to use (#69).
- [ ] An action that would bring the Main Wallet balance **below the bill fund** raises a reminder **before it runs**: which bills are unpaid, the size of the bill fund, and the balance after the action (#69).
- [ ] Actions that trigger the reminder: Transfer from the Main Wallet (to another pocket or to savings), allotment increases, Other Expense, and shortfalls or extra tokens that take from the Main Wallet (#69). (API code on this path: `bill.main_balance_below_fund`.)
- [ ] The owner chooses to continue or change the action; if continuing, the log is flagged "continued after bill reminder" (`bill_reminder`) (#69).
- [ ] The reminder for the same bill appears **once per day**; later actions on the same day run without a dialog and are still logged with the flag (#70).
- [ ] A fixed bill without an estimated amount does not add to the bill fund `(assumed, confirm)`.
- [ ] Before this module exists (Release 1), the bill fund is treated as 0 and the reminder is inactive.

**US5 — Seeing and remembering due dates**
As the money's owner, I want to know which bills are about to fall due, so none are missed.

- [ ] A list of the current period's bills with their status (unpaid or paid) and due dates is shown on screen (the Bills page, `/bills`) `(assumed, confirm: this screen had not been discussed)`.
- [ ] Reminders by notification at D-3 and D-0 (configurable per need), and if missed a reminder at D+1 and then stop (#46); detailed in module 09 (Release 4).
- [ ] The notification has a quick "Record payment" button that opens the form with the need pre-filled (`/bills?pay=…`); **the owner still enters the amount**; the email contains a link to the form and records nothing by itself (#29).

## 3. Functional Requirements

**Must (P0):** direct and token pay methods; manual payment with a free amount; paid status; bill fund and reminder with once-per-day frequency.
**Should (P1):** list of the current period's bills on screen; quick "Record payment" button (waits for module 09).

## 4. Non-Functional Requirements

- The bill fund calculation and reminder check are done on the server (hard constraint 1), not in the SPA.
- Recording requires a connection (online-first, #58).

## 5. Dependencies

- Depends on: modules 01 (fixed-type needs), 02 (pockets, log), 05 (shortfall dialog), 04 (token usage), 10 (periods).
- Affects: modules 03, 05, 04 (actions that trigger the reminder), 08 (bill status in the summary), 09 (due date reminders).

## 6. Open Questions

- There are no open questions about due dates and periods (O19 answered, Decision #79).
- There are no open questions about unpaid token-paid bills (O20 answered, Decision #80).

## Assumptions and gaps

- The "paid" status is determined by whether there is an Expense payment for that need in the current period `(assumed, confirm)`.
- A bill without an estimated amount does not add to the bill fund `(assumed, confirm)`.
