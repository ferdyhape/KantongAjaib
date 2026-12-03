# PRD: Monthly Allotment Tokens

**Status:** Draft (awaiting owner review) · **Source:** Specification section 6 · **Release:** 1 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** The salary must be split into tokens per need every period without retyping everything, and the split must be real (money actually moves) so that allotted money is not easily spent on something else.
**Proposed Solution:** The allotment is built from a draft (from blank, copy of the previous period, or template), approved once, and then the money is moved from the Main Wallet into each need's pocket.
**Success metrics trail:** no metrics are defined yet.

## 2. User Stories & Acceptance Criteria

**US1 — Building an allotment draft**
As the money's owner, I want to build an allotment draft from several sources, so the split each period is quick and learns from the previous period.

- [ ] Three draft sources: **blank** (`blank`), **copy of the previous period** (`copy`), **template** (`template`) (resolved 2026-12-01, #31).
- [ ] When both a previous period and a template exist, **copy of the previous period** is the main option on screen and the template is the second option (#31).
- [ ] On first use (no previous period yet), the only available sources are blank and template.
- [ ] The draft contains token items (need and number of tokens), the Shortfall Pocket allotment (treated like a regular need, #5), and **savings rows** (bucket and amount, #66).

**US2 — Saving and resuming a draft**
As the money's owner, I want to save an unfinished draft, so I can resume it later.

- [ ] A draft can be saved and resumed before it is approved (#40).
- [ ] A draft that is not yet approved moves no money.

**US3 — Approving the allotment**
As the money's owner, I want to approve the draft, so the money is actually distributed to the pockets.

- [ ] On approval, money equal to number of tokens × token value is moved from the Main Wallet to each need's pocket (Transfer), recorded in the log (#16, #8). Example: 30 Food tokens × 20,000 moves 600,000.
- [ ] Savings rows are moved to the chosen bucket (Transfer) (#66).
- [ ] The total of token allotment + Shortfall Pocket + savings rows must not exceed the Main Wallet balance at approval (#16, #5, #66). If it does, approval is rejected with a message stating the excess.
- [ ] The allotment stores a **copy** of the name, category, and token value at approval; later master data changes do not alter it (#52).
- [ ] An allotment for a new period **cannot be approved before the previous period is closed** (#34).
- [ ] If there is an unpaid loan from the Savings Pocket, a "repay now or later?" dialog appears before or while creating the allotment; the owner is free to choose "later" and the allotment is not held back (#20).

**US4 — Saving a template**
As the money's owner, I want to save an allotment as a template, so I can return to a standard arrangement.

- [ ] Any allotment (draft or approved) can be saved as a template (#31).
- [ ] A template does not change the allotment currently in progress.

**US5 — Changing the allotment mid-period**
As the money's owner, I want to add to or reduce the allotment mid-period, so I can adapt to circumstances.

- [ ] **Adding** tokens or a new need moves the money from the Main Wallet to the need's pocket (Transfer) (#32).
- [ ] **Reducing** applies only to unused tokens; the money goes back to the **Main Wallet**, not the Leftover Pocket (#32). Example: 30 tokens, 12 used, at most 18 can be reduced; the allotment never drops below 12.
- [ ] Every change is logged with the reason "allotment added" (`allotment_added`) or "allotment reduced" (`allotment_reduced`) (#32, #8).
- [ ] Reducing the allotment can also be triggered from the dialog before borrowing from savings (#72); detailed in module 05.

## 3. Functional Requirements

**Must (P0):** drafts from blank and from the previous period; saving drafts; approval with money movement and total check; value copy; lock until the previous period is closed; add and reduce mid-period; savings rows; loan dialog.
**Should (P1):** templates (save and use).

## 4. Non-Functional Requirements

- Approving the allotment and moving its money happen in one atomic transaction (hard constraint 4).
- The total limit and lock rules run on the server (hard constraint 1).
- **Soft dependency:** the bill-fund reminder (#69) checks the Main Wallet balance after an action against the bill fund; it becomes active once module 07 (Release 2) exists. Until then the bill fund is treated as 0.

## 5. Dependencies

- Depends on: modules 01 (needs), 02 (pockets, log), 06 (savings buckets), 10 (periods).
- Used by: module 04 (tokens used), 08 (Period Close closes and locks the period), 05 (allotment reduction from the loan dialog).

## 6. Open Questions

- May draft savings rows also be saved in a template? Proposal: yes `(assumed, confirm)`.
- If a need from the previous period has been deactivated in master data, is it copied into the draft? Proposal: it is copied but flagged inactive, and the owner chooses whether to keep it `(assumed, confirm)`.

## Assumptions and gaps

- Approval is rejected when the allotment total exceeds the Main Wallet balance `(assumed, confirm)`; the specification only states that it must not exceed it (#16).
