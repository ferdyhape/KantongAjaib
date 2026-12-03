# PRD: Kantong Ajaib

> Part of the project documentation, see [docs/INDEX.md](../INDEX.md).

Requirements translated from the [specification](../spec/specification.md), split per module.

**Start here:** [00-overview.md](00-overview.md).

**Open question status:** all questions in the discussion notes (#1–#56) are answered; all questions are answered (O1 to O22), see [99-open-questions-and-assumptions.md](99-open-questions-and-assumptions.md).

## Module List

The module list and release scope were confirmed by the owner on 2026-12-01 (Decisions #74 and #75). **Draft files for all modules have been created** (awaiting owner review): modules 01 to 11. Module 11 (reports) has first-version content (Decision #86) and is placed in Release 3 (Decision #89).

| # | File | Module | Contents | Specification section | Release |
| --- | --- | --- | --- | --- | --- |
| 00 | [00-overview.md](00-overview.md) | Overview | — | — | — |
| 99 | [99-open-questions-and-assumptions.md](99-open-questions-and-assumptions.md) | Open questions & assumptions | — | — | — |
| 01 | [01-data-master.md](01-data-master.md) | Master data | Needs, categories | 4, 5 | 1 |
| 02 | [02-pockets-and-log.md](02-pockets-and-log.md) | Pockets and log | Main Wallet, pockets, opening balance, append-only log | 3, 13 | 1 |
| 03 | [03-monthly-allotment-tokens.md](03-monthly-allotment-tokens.md) | Monthly allotment tokens | Drafts, draft sources, savings rows, changing the allotment | 6 | 1 |
| 04 | [04-recording-transactions.md](04-recording-transactions.md) | Recording transactions | Token, change, shortfall, extra token, Other | 4, 7 | 1 |
| 05 | [05-shortfall-and-loans.md](05-shortfall-and-loans.md) | Shortfall coverage and loans | Order, dialogs, savings loans | 8 | 1 |
| 06 | [06-leftover-pocket-and-savings.md](06-leftover-pocket-and-savings.md) | Leftover Pocket and Savings | Buckets, targets, withdrawals, transfers | 9, 10 | 1 |
| 07 | [07-fixed-bills.md](07-fixed-bills.md) | Fixed bills | Pay methods, bill fund, reminder | 11 | 2 |
| 08 | [08-period-close-and-history.md](08-period-close-and-history.md) | Period Close and history | Snapshot summary, period lock | 12 | 2 |
| 09 | [09-notifications.md](09-notifications.md) | Notifications and their settings | In-app, email, thresholds | 14 | 4 |
| 10 | [10-accounts-and-settings.md](10-accounts-and-settings.md) | Accounts and settings | Login, period start date, email, configuration | 2, 12, 14 | 1 |
| 11 | [11-reports.md](11-reports.md) | Reports | Per-need trends, variance patterns, balance development (first version) | 12 | 3 |

## Structure of Each Module File

Summary → User Stories & Acceptance Criteria → Functional Requirements → Non-Functional Requirements → Dependencies → Open Questions → Assumptions and gaps. All module files were created from the module template; the `_module.md` template was deleted after the last module was created. For a new module, copy the structure from one of the existing module files.

## Release Scope

Phased, four releases, confirmed by the owner (Decision #75, changed by #89):

- **Release 1, core money:** modules 10, 01, 02, 03, 04, 05, 06. The owner can split the salary, record token usage, and cover shortfalls. Notifications do not exist yet.
- **Release 2:** modules 07 and 08 (fixed bills, Period Close and history). Must be finished before the first period ends, because a new allotment cannot be created before the old period is closed (Decision #34).
- **Release 3:** module 11 (reports: per-need trends, variance patterns, balance development; tables and charts). It needs several periods of data for trends to show; built after Release 2, so summary snapshots are available (Decisions #86, #89).
- **Release 4:** module 09 (in-app and email notifications). Before Release 4, reminders are only on-screen markers (Decision #89).

## Language and Terminology

These documents use the app's English vocabulary (pocket, allotment, token, shortfall, leftover, bucket, period close). The glossary of Indonesian-to-English terms is in [docs/development/rombak-inggris/02-glosarium.md](../development/rombak-inggris/02-glosarium.md). Decision numbers (#N) and open-question numbers (O-N) are unchanged.
