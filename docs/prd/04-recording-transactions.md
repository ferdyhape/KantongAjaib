# PRD: Recording Transactions

**Status:** Draft (awaiting owner review) · **Source:** Specification sections 4, 7 · **Release:** 1 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** Daily spending must be recorded in a way that limits spending per need and captures the difference between the token value and the money that actually left, so it can be studied.
**Proposed Solution:** Record token usage with the real money spent, compute change or shortfall, and handle depleted tokens and Other expenses.
**Success metrics trail:** no metrics are defined yet.

## 2. User Stories & Acceptance Criteria

**US1 — Using tokens**
As the money's owner, I want to use tokens when paying for something and enter the real money, so the difference is recorded.

- [ ] Usage: choose the need, the number of tokens, and the real money spent (resolved 2026-12-01, section 7).
- [ ] The number of tokens used in one day is not limited; unused tokens accumulate during the current period (#6, #39).
- [ ] The need pocket's balance after use = remaining tokens × token value (#32).
- [ ] **Change:** real money < token value; the difference goes into the Leftover Pocket (Transfer). Example: token 20,000, paid 17,000, change 3,000 (#1).
- [ ] **Shortfall:** real money > token value; the difference is taken in the shortfall coverage order (module 05), starting with the Shortfall Pocket. Example: token 20,000, paid 24,000, shortfall 4,000 (#2, #18, #65).
- [ ] Paying exactly the token value produces no difference.
- [ ] Using several tokens in one transaction uses a single total of real money; the difference is computed from the total against number of tokens × value `(assumed, confirm)`.

**US2 — Recording when tokens run out**
As the money's owner, I want to still record a purchase when that need's tokens are depleted, so the need's report stays complete.

- [ ] The purchase is recorded as an **extra token outside the allotment** (`extra_token`) for the same need, worth the same as that need's token (#33).
- [ ] The money for the extra token is taken in the shortfall coverage order (module 05) and then used; the payment difference still becomes change or shortfall as usual (#33).
- [ ] The log flags the extra token as "not from allotment" (`not_from_allotment`) together with the pocket the money came from (#33, #8).

**US3 — Recording an Other expense or Other income**
As the money's owner, I want to record unplanned events, so history stays complete.

- [ ] The Other category holds free text, and the owner chooses the Transaction Type Income, Expense, or Transfer (#11, #14).
- [ ] Other Expense reduces the Main Wallet; if the Main Wallet balance is short, the shortfall coverage dialog appears (module 05) (#68).
- [ ] The Other text is recorded in the log with its entry (#11).
- [ ] When filling in Other text, the app suggests Other texts the owner has used before so wording stays consistent (resolved 2026-12-01, #84).
- [ ] A "Make category" shortcut creates a new category from that text for later entries; old entries are not changed and remain recorded as Other because the log is append-only (#52, #84).

**US4 — Recording backdated transactions**
As the money's owner, I want to record a transaction I forgot to record in an already closed period, so history stays complete.

- [ ] The owner enters the date of the event; the transaction is recorded in the current period and flagged "backdated" (`backdated`) with its original date (`original_date`) (#54).
- [ ] The closed period does not change.

**US5 — Recording quickly**
As the money's owner, I want the daily recording flow to be short, so I don't stop using the app.

- [ ] Daily flow: choose the need, enter the real money, save `(assumed, confirm: comes from the early discussion notes, not yet confirmed as a criterion)`.

## 3. Functional Requirements

**Must (P0):** token usage with change and shortfall; extra token; Other (Income, Expense, Transfer); backdated transactions; a log entry for every movement.
**Should (P1):** quick recording flow; using several tokens at once.

## 4. Non-Functional Requirements

- One transaction of token use, change, and shortfall coverage runs in one atomic database transaction (hard constraint 4).
- All calculation rules are on the server (hard constraint 1).
- Recording requires a connection (online-first, #58).

## 5. Dependencies

- Depends on: modules 01 (needs, categories), 02 (pockets, log), 03 (allotment, tokens), 05 (shortfall coverage), 06 (Leftover Pocket).
- Used by: module 08 (summary), 07 (fixed-type needs paid with tokens).

## 6. Open Questions

- There are no open questions about the reference report for backdated entries (O1 answered, Decision #88).
- Cancelling or correcting a mis-recorded transaction: a reversal entry (#52). The app lets a transaction be cancelled this way (a cancelled transaction cannot be cancelled again, and a closed period is corrected with a backdated entry instead); the full screen flow was not originally discussed `(assumed, confirm)`.

## Assumptions and gaps

- A single total of real money for several tokens in one transaction `(assumed, confirm)`.
