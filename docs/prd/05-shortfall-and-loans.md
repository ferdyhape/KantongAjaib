# PRD: Shortfall Coverage and Loans

**Status:** Draft (awaiting owner review) · **Source:** Specification section 8 · **Release:** 1 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** Shortfalls of money (shortfall, extra tokens, direct expenses exceeding the Main Wallet) must be covered from clear sources, with no silent movements, and loans from savings must always be noticed and repayable.
**Proposed Solution:** A single shortfall coverage order, a suggestion dialog at the risky points, and loans from the Savings Pocket that are recorded as negative with manual repayment.
**Success metrics trail:** no metrics are defined yet.

## 2. User Stories & Acceptance Criteria

**US1 — Covering a shortfall and extra tokens through the suggestion dialog**
As the money's owner, I want a shortfall to be covered from the sources the app suggests and I approve, so no money moves without my noticing.

- [ ] When a per-transaction shortfall or an extra token occurs, a dialog appears showing the shortfall and a **suggested split** following the order below; the owner accepts with one tap or changes the source and amount of each source (the total must match exactly), like the US3 dialog (#92, #68).
- [ ] Suggestion order: (1) Shortfall Pocket, (2) Leftover Pocket (suggested only when the Shortfall Pocket is already zero), (3) Main Wallet (suggested only when the Leftover Pocket is empty), (4) Savings Pocket as a loan (suggested only when all three are empty) (resolved 2026-12-01, #18, #19, #3).
- [ ] When one pocket is not enough for the whole shortfall, the shortfall is **split**: the pocket is used up first, the remainder comes from the next pocket, and each part becomes its own log entry (#65). Example: shortfall 6,000, Shortfall Pocket 5,000, Leftover Pocket 3,000: 5,000 from the Shortfall Pocket, 1,000 from the Leftover Pocket.
- [ ] A Leftover Pocket cover is flagged in the log (`covered`) (#3).
- [ ] The log flags each part as "suggestion accepted" (`accepted`) or "self-selected" (`self_selected`) (#92). When the suggestion touches the Savings Pocket, the dialog adds an allotment-reduction suggestion (US2).

**US2 — Dialog before borrowing from savings**
As the money's owner, I want to be told before my savings are borrowed, so a loan is always a conscious decision.

- [ ] Every time the order is about to touch the Savings Pocket, a dialog appears stating the loan amount (resolved 2026-12-01, #72).
- [ ] The dialog **suggests reducing the allotment** of need pockets that still have leftovers (e.g. "Food pocket still has 3 tokens left, 60,000"), with a quick button; the money from the reduction goes back to the Main Wallet (#32, #72).
- [ ] The owner can continue borrowing; the loan is recorded with a note about the other pockets that still had leftovers, and that note appears in the Period Close summary (#72).

**US3 — Direct expenses exceeding the Main Wallet**
As the money's owner, I want to still be able to record a real payment even when the Main Wallet is short, so history is complete.

- [ ] The Main Wallet is used until empty, then a dialog shows the shortfall and a **suggested order**: Shortfall Pocket, Leftover Pocket, Savings Pocket (loan) (#68).
- [ ] The owner can accept the suggestion with one tap, or freely change the source and amount of each source; the total must match the shortfall exactly (#68).
- [ ] There is no rejection: a real payment can always be recorded (#68).
- [ ] The log flags each part as "suggestion accepted" or "self-selected" (#68).
- [ ] Applies to Other Expense (module 04, Release 1) and directly paid fixed bills (module 07, Release 2).

**US4 — Managing loans from the Savings Pocket**
As the money's owner, I want to know about and control loans from savings, so my savings don't shrink unseen.

- [ ] The owner chooses which savings bucket to take from; when the Savings Pocket is empty, the balance may go negative, clearly marked on screen and in the log (#42).
- [ ] Initial suggestion in the dialog: the default loan bucket marked by the owner; if none is marked, the bucket with the largest available balance (resolved 2026-12-01, #78).
- [ ] The suggestion is only a suggestion: the owner is free to choose another bucket, and may split the loan across several buckets `(assumed, confirm)`.
- [ ] The withdrawal is a Transfer flagged as negative or a debt to savings (`loan`), not an ordinary withdrawal (#19).
- [ ] An unpaid loan carries over between periods until repaid (#19, #34).
- [ ] Display: Expected · Loan (negative) · Available (#73); detailed in module 06.

**US5 — Repaying a loan**
As the money's owner, I want to repay a loan whenever and in whatever amount I decide, so there is no surprising automatic repayment.

- [ ] Repayment is based on the owner's input, not automatic: a Transfer from the Main Wallet to the Savings Pocket, with timing and amount decided by the owner (#19).
- [ ] Three patterns are allowed: before the allotment, after the allotment, or in instalments (#19).
- [ ] Each repayment reduces the negative balance by its amount; it can be partial or full (#19).
- [ ] Borrowing and repayment are recorded in the log with a reason and reference (#19, #8). (Repayments appear as the `repayment` event with the reason key `loan_repayment`.)
- [ ] Reminders: a dialog when creating the allotment (module 03, #20) and a notification at the start of each month and every 7 days while unpaid, with a 7-day snooze option (module 09, Release 4, #45).

## 3. Functional Requirements

**Must (P0):** suggested coverage order with split and dialog for shortfall, extra tokens, and direct expenses; dialog before borrowing; direct-expense dialog; loans with negative balance; manual repayment.
The shortfall and extra-token dialogs use the same component and rules as the direct-expense dialog (US3).
**Should (P1):** quick allotment-reduction button in the dialog; note of pockets with leftovers in the summary.

## 4. Non-Functional Requirements

- The entire order runs on the server in one atomic transaction per event (hard constraints 1 and 4).
- **Soft dependency:** the bill-fund reminder (#69, #70) checks actions that touch the Main Wallet; it becomes active once module 07 (Release 2) exists.
- Errors use the API codes `transaction.cover_required`, `transaction.cover_source_not_allowed`, `transaction.cover_total_mismatch` (sources must add up to the shortfall exactly), `loan.not_borrowed`, `loan.exceeds_owed`, and `loan.main_balance_insufficient`.

## 5. Dependencies

- Depends on: modules 02 (pockets, log), 06 (Leftover Pocket, Savings), 03 (allotment reduction), 04 (shortfall and Other triggers).
- Used by: modules 07 (direct payment of fixed bills), 08 (summary), 09 (loan reminders).

## 6. Open Questions

- There are no open questions about the loan bucket suggestion (O18 answered, Decision #78).
- Answered: per-transaction shortfall steps (1) to (3) use the dialog (#92).

## Assumptions and gaps

- No assumptions remain; the dialog for shortfall and extra tokens is confirmed (#92, changing assumption #68).
