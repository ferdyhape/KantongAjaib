# Development Checklist — Kantong Ajaib

**Status:** Draft · **Related:** [roadmap.md](roadmap.md), [git-workflow.md](git-workflow.md)

Two parts: (1) a Definition of Done template reused for each module, (2) a status tracker.

> **Section rule:** every item in part 1 is a CANDIDATE. Keep it only if the owner confirms it applies; write `Not applicable — decided …` for the rest. Add items the owner asks for.

## 1. Definition of Done per Module

- [ ] The module's business rules are applied on the server, not in the SPA (ADR-001).
- [ ] Every fund movement between pockets is in an atomic transaction and recorded in the append-only log; no log edits or deletes (Decisions #8, #52).
- [ ] Master data is not permanently deleted, and allotments and summaries store a copy of the values (Decision #52).
- [ ] The UI gives a clear marker for negative balances, extra tokens, backdated notes, and cover between pockets (Decisions #3, #33, #42, #54), when the module touches them.
- [ ] Tests: `php artisan test` (Pest) and `npm test` (Vitest) pass; cover the server business rules and the module's screen components (#94).
- [ ] Every requirement and acceptance criterion in the module's PRD is checked one by one.
- [ ] Every deviation from the documents is recorded in [revision-log.md](revision-log.md) BEFORE the change is handed off.
- [ ] [work-log.md](../archive/work-log.md) is updated.

## 2. Status Tracker

| Phase | Module | Status | Notes |
| --- | --- | --- | --- |
| 0 Setup | — | 🟡 In progress | Confirmed #94; backend and frontend scaffold done; remaining: automatic backup and restore test, plus remote/branch |
| 1 (Release 1) | 10 Accounts and settings | 🟡 Code done, awaiting the owner's manual test | Includes registration + email OTP (#174); needs MAIL_* on the server |
| 2 (Release 1) | 01 Master data, 02 Pockets and log | 🟡 Code done, awaiting the owner's manual test | |
| 3 (Release 1) | 06 Leftover Pocket and Savings | 🟡 Code done, awaiting the owner's manual test | |
| 4 (Release 1) | 03 Monthly allotment tokens | 🟡 Code done, awaiting the owner's manual test | |
| 5 (Release 1) | 04 Recording transactions, 05 Shortfall and loans | 🟡 Code done, awaiting the owner's manual test | |
| 6 (Release 2) | 07 Fixed bills | 🟡 Code done, awaiting the owner's manual test | |
| 7 (Release 2) | 08 Period close and history | 🟡 In progress | Code done, awaiting the owner's manual test (#109) |
| 8 (Release 3) | 11 Reports | 🟡 Code done, awaiting the owner's manual test (#110) | First-version contents decided (#86); chart library Chart.js + react-chartjs-2 (#91) |
| 9 (Release 4) | 09 Notifications | 🟡 Code done, awaiting the owner's manual test (#130) | In-app + SMTP email; needs cron schedule:run and MAIL_* in production |

**Legend:** ⬜ Not started · 🟡 In progress · 🟢 Done (passes part 1) · 🔴 Blocked (reason in Notes + revision log)

Update at the start (🟡, before writing code) and at the end (🟢) of each phase.
