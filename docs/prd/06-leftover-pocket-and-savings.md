# PRD: Leftover Pocket and Savings

**Status:** Draft (awaiting owner review) · **Source:** Specification sections 9, 10 · **Release:** 1 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** Savings from thrift and savings deposits need a clear place that can be reused and does not mix with allotted money.
**Proposed Solution:** A Leftover Pocket for thrift results (accumulating across months) and a Savings Pocket with free-form buckets, complete with ways to use and move their contents.
**Success metrics trail:** no metrics are defined yet.

## 2. User Stories & Acceptance Criteria

**US1 — Gathering thrift results in the Leftover Pocket**
As the money's owner, I want change and allotment leftovers to collect in one pocket, so the thrift results are visible.

- [ ] Per-transaction change goes into the Leftover Pocket (resolved 2026-12-01, #1).
- [ ] Other sources (leftover tokens and the leftover of the Shortfall Pocket at month end) are handled by module 08 (#6, #7, #34).
- [ ] The Leftover Pocket balance carries over and accumulates across months (#9).

**US2 — Using the Leftover Pocket's contents**
As the money's owner, I want to use the Leftover Pocket's contents for different purposes, so the thrift results are useful.

- [ ] Withdraw to buy: Transaction Type **Expense**, with a category (#10).
- [ ] Withdraw to save: **Transfer** to a savings bucket (#10, #14).
- [ ] Withdraw for something else through Other; the owner chooses the Transaction Type (#10, #11).
- [ ] **Transfer** to the Main Wallet, in part or in full (#36).
- [ ] Every use is recorded in the log with its purpose.

**US3 — Managing the Savings Pocket and its buckets**
As the money's owner, I want to split savings into several goals, so each saving has meaning and progress.

- [ ] Buckets are named freely by the owner (per goal, account, or anything else) (#13).
- [ ] A bucket may have a target amount and progress (optional); a bucket without a target is still valid (#41).
- [ ] Transfers between buckets are allowed, of type Transfer, recorded in the log (#41).
- [ ] The owner may mark one bucket as the **default loan bucket**, used as the initial suggestion in the loan dialog (#78); detailed in module 05.
- [ ] Buckets carry over between months (section 10) and are only archived, never deleted (#52).
- [ ] A savings bucket can be archived only when its balance and loan are zero `(assumed, confirm)`. (The API rejects archiving otherwise: `bucket.archive_requires_zero_balance`.)

**US4 — Saving from the Main Wallet**
As the money's owner, I want to save directly from my salary, so I don't have to wait for Period Close.

- [ ] Transfer from the Main Wallet to a savings bucket (category Savings Deposit) at any time as long as the Main Wallet balance is sufficient (#66).
- [ ] Savings rows in the monthly allotment draft are moved when the allotment is approved; detailed in module 03 (#66).

**US5 — Seeing savings when there is a loan**
As the money's owner, I want to clearly see when my savings are being borrowed, so I am not misled by the numbers.

- [ ] Buckets and the Savings Pocket show three figures side by side: **Expected**, **Loan** (negative, clearly shown), **Available**. Example: 500,000 · −53,000 · 447,000 (resolved 2026-12-01, #73).
- [ ] On narrow screens it may be condensed into one line without dropping any figure (#73).
- [ ] Loan repayment is recorded manually by the owner; detailed in module 05 (#19).

## 3. Functional Requirements

**Must (P0):** change into the Leftover Pocket; withdrawals from the Leftover Pocket (Expense, Transfer, Other); Transfer to the Main Wallet; freely named savings buckets; Transfer from the Main Wallet to savings; the three savings figures.
**Should (P1):** bucket target and progress; Transfer between buckets; bucket archiving.

## 4. Non-Functional Requirements

- All movements are atomic and recorded in the log (module 02).
- Calculation rules (e.g. sufficient-balance limits, negative balances) live on the server.

## 5. Dependencies

- Depends on: modules 02 (pockets, log), 10 (accounts), 01 (categories).
- Used by: modules 03 (savings rows), 05 (loans), 08 (moves at Period Close, the "Leftover Pocket accumulating" suggestion).
- **Soft dependency:** the suggestion shown when the Leftover Pocket accumulates (a fixed amount threshold, #37) appears at Period Close (Release 2) and in notifications (Release 4); the threshold has been stored since Release 1 through module 10 (`leftover_threshold`).

## 6. Open Questions

- The form and content of the "withdrawal purpose" reason for Leftover Pocket withdrawals that are neither buying nor saving have not been detailed `(assumed, confirm: use the Other category with free text)`.
- The bucket suggestion for loans has been decided (O18, Decision #78): the default loan bucket marked by the owner, falling back to the bucket with the largest balance.

## Assumptions and gaps

- Bucket archiving only when balance and loan are zero `(assumed, confirm)`.
