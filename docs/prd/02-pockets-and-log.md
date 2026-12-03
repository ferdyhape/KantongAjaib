# PRD: Pockets and Log

**Status:** Draft (awaiting owner review) · **Source:** Specification sections 3, 13 (and #52, #54, #67) · **Release:** 1 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** Money moving between pockets must always be traceable, because the app's core function is a history to learn from. Silent movements or editable data would defeat that purpose.
**Proposed Solution:** Pockets to hold money, and an append-only movement log that is the source of truth for balances.
**Success metrics trail:** no metrics are defined yet; the core function comes from #52.

## 2. User Stories & Acceptance Criteria

**US1 — Viewing pockets and their balances**
As the money's owner, I want to see all pockets and their balances, so I know where my money is.

- [ ] Pocket kinds: Main Wallet (`main`), Token Pocket (`token`, one per need), Shortfall Pocket (`shortfall`), Leftover Pocket (`leftover`), Savings Pocket (`savings`, with buckets) (resolved 2026-12-01, section 3).
- [ ] Total money = the sum of all pockets (section 3).
- [ ] A pocket's balance can be recomputed from the log and the result equals the displayed balance (#8, #52).
- [ ] Pockets are not deleted permanently, only archived (#52).

**US2 — Recording the opening balance and salary**
As the money's owner, I want to record my salary and the money I had before using the app, so the app starts with correct numbers.

- [ ] Salary is recorded as Income and lands in the Main Wallet (#15).
- [ ] Salary is recorded **manually** with the actual date and amount; bonuses and other income go through another Income category or Other; there is no automatic recording (resolved 2026-12-01, #85).
- [ ] The opening balance is recorded as Income in the Opening Balance category into the Main Wallet, excluded from total income in the summary, then distributed through the regular path (#67).
- [ ] Example: an opening balance of 10,000,000 is split into 5,000,000 savings, 2,000,000 Emergency Fund, and 3,000,000 tokens; the split totals exactly 10,000,000 and every movement is logged (#67).
- [ ] Non-salary income may be recorded through Other or another Income category (section 4).

**US3 — Moving money between pockets**
As the money's owner, I want to move money between pockets, so I can arrange my money according to plan.

- [ ] The Transfer Transaction Type does not change total money (#14).
- [ ] Transferring from the Main Wallet to a savings bucket is allowed at any time as long as the Main Wallet balance is sufficient (#66); the savings rules are detailed in module 06.
- [ ] Every movement happens in one atomic database transaction: both sides change, or neither does (hard constraint 4 in AGENTS.md).

**US4 — Tracing history through the log**
As the money's owner, I want to open the movement log, so I understand the origin and reason of every balance change.

- [ ] The log is append-only: entries are never edited or deleted; corrections go through a reversal entry that references the original entry (#52).
- [ ] Every entry contains: time, event type, source pocket, destination pocket, amount, reason, triggering reference, period, and the related need id (#8, #52).
- [ ] Display: one chronological list with at least pocket, transaction type, and month (period) filters, plus a history tab on every pocket (#43).
- [ ] Special flags that must be visible in the log: Leftover Pocket cover (`covered`), extra token "not from allotment" (`not_from_allotment`), savings loan (negative, `loan`), backdated entries with the original date (`backdated`), "suggestion accepted" or "self-selected" (`suggestion`), "continued after bill reminder" (`bill_reminder`) (#3, #33, #42, #54, #68, #69).

**US5 — Recording backdated transactions**
As the money's owner, I want to record transactions I forgot to record, so history stays complete.

- [ ] A closed period is locked; backdated entries are recorded in the current period with their original date and flagged "backdated" (#54).
- [ ] Every entry goes into the period according to its recording date (#71).

**US6 — Exporting the log**
As the money's owner, I want to export the log to a spreadsheet, so I can learn from history outside the app.

- [ ] The movement log can be exported to **CSV** with a choice of period range (resolved 2026-12-01, #83).
- [ ] The CSV columns are at minimum the same as the log fields: time, event type, source pocket, destination pocket, amount, reason, reference, period, need, and special flags (#8, #52, #83).
- [ ] Export does not change any data.
- [ ] Format details (column separator, encoding so it reads correctly in a spreadsheet) are a developer decision `(assumed, confirm)`.

## 3. Functional Requirements

**Must (P0):** pockets and balances; append-only log with complete fields; atomic Transfer; opening balance and salary; reversal entries; log filters; per-pocket history tab; backdated flagging.
**Should (P1):** a balance consistency check against the log that the owner can run; log export to CSV (#83).

## 4. Non-Functional Requirements

- **History integrity:** no operation changes or deletes log entries (#52). Enforced on the server and in the database, not only in the display.
- **Atomic:** every movement in one transaction.
- **Reliability:** history is backed up automatically every day on the server (on the VPS and off the VPS) and can be downloaded manually from the app; restoration must be tested before real data is used (resolved 2026-12-01, #82). Backup details: #90. History export: see US6 (#83).

## 5. Dependencies

- Depends on: modules 10 (accounts, periods), 01 (needs for token pockets).
- Used by: all other modules; module 06 governs the contents of the Leftover and Savings pockets.

## 6. Open Questions

- There are no open questions about the reference report for backdated entries (O1 answered, Decision #88).
- History export has been decided (O5 answered, Decision #83); see US6.
- **O22:** answered (#90).
- A user-friendly way to correct (e.g. a "cancel" button that creates a reversal entry) had not been discussed `(assumed, confirm)`. (The app now lets a transaction be cancelled, which writes a reversal entry; see module 04.)

## Assumptions and gaps

- Amounts are stored with two decimal digits (#91).
