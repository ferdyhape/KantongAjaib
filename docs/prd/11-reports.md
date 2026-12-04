# PRD: Reports

**Status:** Draft (awaiting owner review) · **Source:** Specification section 12 (Decision #86) · **Release:** 3 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** The Period Close summary snapshots one period, but patterns only show up across many periods at once. Without cross-period reports, the owner finds it hard to answer questions like "is my Food shortfall getting bigger?" or "are my savings growing?".
**Proposed Solution:** Cross-period reports computed from existing data; the first version covers per-need trends, variance patterns, and balance development.
**Success metrics trail:** no metrics are defined yet; supports the core history function (#52).

## 2. User Stories & Acceptance Criteria

**US1 — Seeing per-need trends across periods**
As the money's owner, I want to see each need's usage from period to period, so I can adjust allotments and token values.

- [ ] For each need and each period: tokens used compared with the allotment, total change, and total shortfall (resolved 2026-12-01, #86, report A).
- [ ] The period range can be chosen.
- [ ] Extra tokens outside the allotment are shown separately from allotment usage (#33).

**US2 — Seeing variance patterns**
As the money's owner, I want to know whether I tend to overspend or save, so I can set the Shortfall Pocket and token values properly.

- [ ] Net variance = total change minus total shortfall, per need and in total, each period (resolved 2026-12-01, #86, report C). Example from the [simulation](../spec/one-month-simulation.md): Food 27 tokens expected 540,000 but actually 617,000, so over budget by 77,000.
- [ ] A positive net figure is marked under budget (`under_budget`) and a negative one over budget (`over_budget`); zero is on budget (`on_budget`).

**US3 — Seeing balance development**
As the money's owner, I want to see how the Leftover Pocket, savings, and loans develop, so I know whether my habits are improving.

- [ ] The closing balance of each period for the Leftover Pocket, each Savings Pocket bucket (Expected, Loan, Available), and total unpaid loans (resolved 2026-12-01, #86, report D; the three-figure display comes from #73).
- [ ] Data is taken per period (closing balance) `(assumed, confirm: per period, not per day)`.

**US4 — Backdated entries in reports**
As the money's owner, I want to know which figures include backdated entries, so I don't misread trends.

- [ ] The report's base figures use the **recording period**, so figures of a closed period match its summary snapshot (resolved 2026-12-01, #88).
- [ ] Cells that include backdated entries are flagged, with the backdated count and amount.
- [ ] A "show by event date" button moves backdated entries to the period of their original date in the report view; the summary snapshot does not change (#88, #54).

**US5 — Display form**
- [ ] Each report is shown as a **table and a chart** (line or bar depending on the data type) (resolved 2026-12-01, #87).
- [ ] Charts and tables are readable on a phone screen (responsive) `(assumed, confirm)`.
- [ ] The chart library is a new dependency that had not yet been chosen; choosing it needed owner confirmation (ADR-001). (Decided: Chart.js with react-chartjs-2, #91.)

## 3. Functional Requirements

**Must (P0):** report A (per-need trends), C (variance patterns), D (balance development) with a period range choice; each report shown as a table and a chart (#87).
**Deferred (outside the first version):** report B (spending per category across periods), E (shortfall patterns). Report B can be done in the meantime through CSV export in a spreadsheet (#83).

## 4. Non-Functional Requirements

- Reports **do not change data**, and are computed on the server from the log and summary snapshots (#52, hard constraint 1).
- Closed periods use the summary snapshot so their figures do not change; the current period is marked provisional `(assumed, confirm)`.

## 5. Dependencies

- Depends on: modules 08 (summary snapshot, closed periods), 02 (log), 04 (transactions), 06 (Leftover Pocket and Savings), 05 (loans).

## 6. Open Questions

- **O2 (remaining):** the chart library to use (a new dependency, needs owner confirmation); decided at the start of the reports phase (Release 3). (Answered by Decision #91: Chart.js with react-chartjs-2.)
- There are no open questions about the reference report for backdated entries (O1 answered, Decision #88).

## Assumptions and gaps

- Report D balances are taken per period, not per day `(assumed, confirm)`.
- The current period is shown provisionally and marked `(assumed, confirm)`.
