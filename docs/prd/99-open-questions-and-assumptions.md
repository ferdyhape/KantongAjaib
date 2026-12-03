# Open Questions & Assumptions

## Answered

| # | Module | Question | Decision (who, date) |
| --- | --- | --- | --- |
| R1 | Whole app | All questions in the [discussion notes](../archive/catatan-diskusi.md) (pockets, transaction types, allotment, shortfall coverage, Period Close, notifications, history) | Owner, 2026-11-29 to 2026-12-01; see Decision History #1–#56 in the [specification](../spec/specification.md) |
| R2 | Whole app | Stack, app form, version control, documentation package | Owner, 2026-12-01; see #57–#64 and [ADR-001](../architecture/00-tech-stack-adr.md) |
| R3 (O7) | Shortfall coverage | When one pocket is not enough for the whole shortfall, is it split across the next pockets or taken entirely from the next pocket? | Owner, 2026-12-01: split, the pocket is used up first; see #65 |
| R4 (O8) | Pockets | May one save directly from the Main Wallet to the Savings Pocket? | Owner, 2026-12-01: allowed through two paths at once (savings rows in the monthly allotment, and Transfer at any time mid-month); see #66 |
| R5 (O9) | Start of use | How is money that existed before using the app recorded? | Owner, 2026-12-01: Income with the Opening Balance category into the Main Wallet, not counted as income, then distributed through the regular path; see #67 |
| R6 (O10) | Fixed bills and Other | What happens when a direct expense exceeds the Main Wallet balance? | Owner, 2026-12-01: a dialog with a suggested order Shortfall Pocket, Leftover Pocket, Savings Pocket (loan); the user accepts with one tap or changes sources and amounts freely; see #68 |
| R7 (O11) | Shortfall coverage | Should money for directly paid fixed bills be protected from being eaten by a shortfall? | Owner, 2026-12-01: neither held back nor left unattended; the estimated bill amount is recorded, and an action that brings the Main Wallet balance below the bill fund raises a reminder first; see #69 |
| R8 (O15) | Bill fund | Reminder frequency when actions touching the bill fund repeat? | Owner, 2026-12-01: once per day per bill; see #70 |
| R9 (O12) | Periods | Is a "month" a calendar month or a pay cycle, and what about salary recorded before the month closes? | Owner, 2026-12-01: the user sets the period start date (default 1); salary before Period Close goes into the new period and is excluded from the Main Wallet leftover that is split; see #71 |
| R10 (O13) | Savings loans | Should the app suggest reducing the allotment of pockets that still have leftovers before borrowing from savings? | Owner, 2026-12-01: yes, through a dialog before borrowing, and the note appears in the Period Close summary; see #72 |
| R11 (O14) | Savings Pocket | When there is a loan, which figures are shown in the savings balance? | Owner, 2026-12-01: three figures side by side (Expected, Loan with a clear negative, Available); see #73 |
| R12 (O6) | Modules and releases | Is the module list correct, and is the release single or phased? | Owner, 2026-12-01: ten modules confirmed (including the new Accounts and settings module), Reports deferred; phased release in three stages; see #74 and #75 |
| R13 (O16) | Accounts and settings | What are the login and account recovery methods? | Owner, 2026-12-01: email and password; first account and recovery through a server command, with no registration page; see #76 (later superseded by registration with email verification, #174) |
| R14 (O17) | Master data | What are the initial categories (seed)? | Owner, 2026-12-01: the rule categories (Salary, Opening Balance, Savings Deposit, Other) plus common Expense examples (Food, Transport, Rent, Bills, Shopping, Entertainment, Health) that may be changed or archived; see #77 |
| R15 (O18) | Shortfall coverage | Which savings bucket is the initial suggestion in the loan dialog? | Owner, 2026-12-01: the default loan bucket marked by the owner, falling back to the bucket with the largest available balance; only a suggestion, the owner is free to choose another bucket; see #78 |
| R16 (O19) | Fixed bills | How is the due date paired with the period? | Owner, 2026-12-01: a calendar date that falls within the current period, changeable for one period only; see #79 |
| R17 (O20) | Fixed bills and Period Close | Are leftover tokens of unpaid token-paid fixed bills at Period Close counted as thrift? | Owner, 2026-12-01: a warning before approving; choose per bill to pay first or continue with the conversion, which is flagged in the summary; see #80 |
| R18 (O21) | Notifications | Sending hour and time zone for the email daily digest and reminders? | Owner, 2026-12-01: one time zone and one default hour entered by the owner in settings, with the option of changing the hour per type; see #81 |
| R19 (O5, backup part) | Reliability | How is history backed up? | Owner, 2026-12-01: automatic daily on the server (on the VPS and off the VPS) plus a manual download button in the app; restoration must be tested; see #82 |
| R20 (O5, export part) | Reliability | Should history be exportable out of the app? | Owner, 2026-12-01: the log to CSV with a period range, and each period's summary to CSV and an easy-to-read form (PDF, assumed); see #83 |
| R21 (O3) | Master data | Can frequently used Other text be turned into a fixed category? | Owner, 2026-12-01: the app suggests previously used text and provides a "Make category" shortcut for later entries, old entries are not changed, with no automatic reminder; see #84 |
| R22 (O4) | Income | How is salary recorded in detail? | Owner, 2026-12-01: manual with the actual date and amount, plus a reminder and a quick "Record salary" button from the payday and estimated amount in settings; see #85 |
| R23 (O2, content part) | Reports | Which reports are needed to learn from history? | Owner, 2026-12-01: the first version has per-need trends across periods, variance patterns, and balance development (A, C, D); spending per category (B) and shortfall patterns (E) are deferred; see #86 |
| R24 (O2, form part) | Reports | How are reports displayed? | Owner, 2026-12-01: table and chart; the chart library is a new dependency not yet chosen; see #87 |
| R25 (O1) | Period Close and history | For backdated entries, is the reference report by event date or recording period? | Owner, 2026-12-01: base figures by recording period (matching the snapshot), backdated cells flagged, and a "show by event date" button; see #88 |
| R26 (O2, release part) | Reports | In which release is module 11 built? | Owner, 2026-12-01: Release 3, and notifications (module 09) shift to Release 4; see #89 |
| R27 (O22) | Reliability | Backup details? | Owner, 2026-12-01: keep 30 days only; off-VPS copy to Google Drive or Dropbox; manual download in two formats (.sql.gz and ZIP of CSVs); email if the automatic backup fails; see #90 |
| R28 (O2) | Reports | Chart library? | Owner, 2026-12-01: Chart.js with react-chartjs-2; see #91 |

## Still Open

Questions the owner has not yet answered, in clarification format. Move them to "Answered" once answered; do not turn them into assumptions.

_(none)_

## Assumptions (not yet confirmed)

_(all assumptions in this list have been confirmed, see #91, #92, #93)_
