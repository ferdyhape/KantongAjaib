# PRD: Period Close and History

**Status:** Draft (awaiting owner review) · **Source:** Specification section 12 (and #34, #35, #37, #44, #54, #71, #72) · **Release:** 2 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** The app's core function is learning from history. Without a clear period close and a saved summary, history can change or be incomplete, and end-of-period movements can happen unnoticed.
**Proposed Solution:** A manual Period Close process that shows a complete summary, runs the end-of-period movements after the owner approves, saves the summary as a snapshot, and locks the period.
**Success metrics trail:** no metrics; the core function comes from #52.

## 2. User Stories & Acceptance Criteria

**US1 — Opening Period Close**
As the money's owner, I want to close a period consciously, so no end-of-period movement happens silently.

- [ ] Period Close is run **manually** by the owner; the app does not close the period automatically (resolved 2026-12-01, #34).
- [ ] A "time to close the period" reminder appears at the end of the period; in Release 2 as an on-screen marker, and through notifications in Release 4 (module 09).
- [ ] Period Close can only be run after the period's end date has passed `(assumed, confirm)`. (The API enforces this: `period.not_ended`.)

**US2 — Viewing the summary before approving**
As the money's owner, I want to see a complete summary before approving, so I understand what happens and learn from it.

- [ ] The summary **must be complete** (the owner's emphasis, #44) and contain: leftover tokens per need, total change, total shortfall and Shortfall Pocket usage, unpaid loans, spending per category, comparison with the previous period, opening and closing balance of each pocket, total income, covers between pockets, extra tokens outside the allotment, Main Wallet movements, fixed bills paid, loan borrowing and repayment with a note of other pockets that still had leftovers (#44, #72), and token bills unpaid at close (#80).
- [ ] Total income does not count the Opening Balance (#67).
- [ ] Unpaid token-paid fixed bills are flagged, and before approving the owner chooses per bill: **pay first** (records the payment and then continues) or **continue with the conversion** (the leftover tokens go to the Leftover Pocket, and the summary flags "unpaid when the period was closed", note key `unpaid_when_closed`) (resolved 2026-12-01, #80).
- [ ] In the first period, the "comparison with the previous period" part is stated as not available, not silently left empty.
- [ ] If the Leftover Pocket balance is above the threshold the owner has set, the summary shows a suggestion to move it with a quick button; if the threshold has not been set, no suggestion appears (#37, #50).
- [ ] Figures in the summary can be traced to the log; the summary is computed entirely from the log (#52).

**US3 — Splitting the Main Wallet leftover**
As the money's owner, I want to decide the fate of the Main Wallet leftover, so free money does not move without my decision.

- [ ] Main option: the leftover is **carried over** to the next period; the owner may split it across several destinations: carried over, the Leftover Pocket, and Savings Pocket buckets (#35). (The split is sent as `main_split`; the API rejects a split larger than the splittable leftover: `period.split_exceeds_main`.)
- [ ] The split total must match the Main Wallet leftover exactly; any part not filled in is carried over automatically (#35).
- [ ] The leftover being split **excludes income dated in the new period** (a salary already recorded before the period is closed) (#71).
- [ ] Each part is recorded as its own movement in the log (#35, #8).

**US4 — Approving Period Close**
As the money's owner, I want to approve the close, so that period's history is locked and a new allotment can be created.

- [ ] On approval: leftover tokens × token value move to the Leftover Pocket; the Shortfall Pocket leftover moves to the Leftover Pocket; the Main Wallet leftover split is carried out; all are Transfers and recorded in the log (#6, #7, #34, #35).
- [ ] The Leftover Pocket, Savings Pocket, and unpaid loans carry over to the next period (#9, #19).
- [ ] The summary is saved as a **snapshot** and its figures do not change, even if corrections or backdated transactions follow later (#44).
- [ ] The closed period is **locked**; the allotment for the new period can only be created afterwards (#34, #54).
- [ ] The whole Period Close runs in one atomic transaction; if it fails, no movement happens (hard constraint 4).
- [ ] Period Close cannot be undone once approved; corrections go through backdated entries `(assumed, confirm)`.

**US5 — Opening the summary history**
As the money's owner, I want to open summaries of past periods, so I can learn from every month.

- [ ] A list of summaries of all closed periods, which can be reopened at any time, and whose content is the same as when closed (#44, #52).
- [ ] Backdated entries against an already closed period appear in the period in which they were recorded, with their original date and the "backdated" flag (#54); report basis: the recording period, with an option by event date (#88).

**US6 — Exporting the summary**
As the money's owner, I want to take each period's summary out of the app, so it can be read and processed elsewhere.

- [ ] Each closed period's summary can be exported to **CSV** and to an **easy-to-read** form, PDF `(assumed, confirm: PDF format)` (resolved 2026-12-01, #83).
- [ ] The export content is the same as the saved snapshot (#44, #83).
- [ ] Generating PDF needs a new library; choosing it is a new dependency that needs owner confirmation (ADR-001) `(assumed, confirm)`.

## 3. Functional Requirements

**Must (P0):** manual Period Close; complete summary; Main Wallet leftover split; end-of-period movements; summary snapshot; period lock; summary history list.
**Should (P1):** Leftover Pocket accumulating suggestion with a quick button; a rich comparison with the previous period (waits for O2); summary export to CSV and PDF (#83).

## 4. Non-Functional Requirements

- All summary calculation and movements on the server (hard constraint 1); the snapshot is stored in the database and cannot be changed (#52).
- Locked month: the server rejects direct changes to an already closed period (#54). (API code: `transaction.period_closed`; correct with a backdated entry.)

## 5. Dependencies

- Depends on: modules 02 (log, pockets, periods), 03 (leftover tokens, allotment lock), 04 (transactions), 05 (loans), 06 (Leftover and Savings Pockets), 07 (bill status), 10 (period start date).
- Used by: modules 09 (end-of-period reminder), 11 (reports, deferred).

## 6. Open Questions

- There are no open questions about the reference report for backdated entries (O1 answered, Decision #88).
- **O2:** the form and visualization of the report for comparison across periods.
- There are no open questions about unpaid token-paid bills (O20 answered, Decision #80).
- May Period Close be run before the period's end date? Proposal: no `(assumed, confirm)`.

## Assumptions and gaps

- Period Close only after the period's end date, and cannot be undone `(assumed, confirm)`.
