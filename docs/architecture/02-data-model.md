# Data Model — Kantong Ajaib

**Status:** Draft · **Related:** [00-tech-stack-adr.md](00-tech-stack-adr.md), [docs/prd/](../prd/README.md)

> Optional document (the data-model package was chosen by the owner). The names below are proposals until confirmed; update this document in the same change if the implemented schema deviates.

## 1. Overview

All data is stored in the MySQL database. Every record has an owner (user) from the start so the app is ready for multiple users (Decision #51). Data principles that apply across all entities (Decision #52):

- **Append-only** for the log: no edits or deletes; corrections go through a reversal entry that references the original entry.
- **Copies (snapshots)** of values on approved allotments and on closed month summaries.
- **No permanent deletion** for needs, pockets, and buckets; they are only deactivated or archived.
- **Traceability**: each log entry carries the period (month), the related need, and a trigger reference.
- Money amounts are stored with two decimal digits (Decision #91).

## 2. Entities and Relationships

```mermaid
erDiagram
    USER ||--o{ POCKET : owns
    USER ||--o{ NEED : owns
    CATEGORY ||--o{ NEED : groups
    NEED ||--o| POCKET : "has a token pocket"
    POCKET ||--o{ SAVINGS_BUCKET : "split into (Savings only)"
    MONTHLY_ALLOTMENT ||--|{ ALLOTMENT_ITEM : contains
    NEED ||--o{ ALLOTMENT_ITEM : "copied into"
    POCKET ||--o{ POCKET_LOG : "source or destination"
    TRANSACTION ||--o{ POCKET_LOG : triggers
    PERIOD ||--|| PERIOD_SUMMARY : "snapshot at close"
    USER ||--o{ NOTIFICATION : receives
    NOTIFICATION_GROUP ||--o{ NOTIFICATION_TYPE : contains
    NOTIFICATION_TYPE ||--o{ NOTIFICATION : "type of"
```

The relationships above are `(assumed, confirm)`; the entities were derived from the [specification](../spec/specification.md), not from schema decisions.

## 3. Details per Entity

**Pocket** — kind (Main Wallet, Token, Shortfall, Leftover, Savings; stored as `main`, `token`, `shortfall`, `leftover`, `savings`), name, owner, active/archived status, link to the need (for Token and Shortfall). The balance can be recomputed from the log. A Savings Pocket can have a negative balance (a loan) with a clear marker.

**Savings Bucket** — free-form name, optional target amount, progress, active/archived status.

**Category** — name, default Transaction Type (Income, Expense, Transfer), an Other category with free text per entry, and a flag **excluded from total income** (used by the Opening Balance category, Decision #67). Protected categories carry a `system_key` (`salary`, `opening_balance`, `savings_deposit`, `other`).

**Need** — name, category, value per token, type (fixed or flexible), pay method (direct or through tokens, for the fixed type), due date (for the fixed type), estimated amount (optional, for direct fixed bills; the basis for the bill fund calculation, Decision #69), notification threshold (unit and value, optional), Shortfall Pocket flag, convenience fields (note, icon or color, display order), active/archived status.

**Monthly Allotment and Allotment Item** — period, status (draft or approved), draft source (blank, copy of last month, template). An allotment item stores a **copy** of the name, category, and token value at approval, plus the number of tokens. An allotment item can also be a **savings row** (savings bucket and amount) with no token value (Decision #66). An allotment template is an allotment saved for reuse.

**Transaction** — transaction type, category, related need, number of tokens, copied token value, actual money spent, the difference (change or shortfall), extra-token flag outside the allotment, event date, recording date, backdated flag.

**Pocket Log** (append-only) — time, event type, source pocket, destination pocket, amount, reason (`reason_key` + `reason_params`, with `reason` as a fallback text for old rows), trigger reference, period, need id, reference to the original entry if a reversal entry.

**Period** — start date and end date (from the start date set by the user, Decision #71), status (running or closed), closing time. A closed period is locked. Each record goes into the period according to its recording date.

**Period Bill** — a pair of a fixed-type need and a period: effective due date (from the calendar date in the master that falls within the period, or changed by the owner for that period only, Decision #79), copied estimated amount, and paid status `(assumed, confirm)`.

**Period Summary** — a snapshot of the full contents at closing: leftover tokens per need, total change, total shortfall and Shortfall Pocket usage, outstanding loans, spending per category, comparison with last month, opening and closing balance of each pocket, total income, cover between pockets, extra tokens, Main Wallet transfers, fixed bills paid, loan withdrawals and repayments.

**Savings Loan** — source bucket, amount, remaining negative balance, repayment history (linked to the log).

**Notification** — type, group, message (rendered from the type and `params`, with the stored text as a fallback), status (new or read), link to the related data, delivered channel.

**Notification Group and Type** — stored as data: name, group, default channel value, default threshold value. **Notification Preferences** — override per group and per type (off, in app, in app + email), plus delivery time per type (optional, Decision #81).

**User Settings** — period start date (default 1, limited to 1–28 `(assumed, confirm)`), default loan bucket (optional, Decision #78), time zone and default delivery time (Decision #81, no default time zone), payday and estimated salary amount (optional, Decision #85), destination email address, Leftover Pocket suggestion threshold (`leftover_threshold`), default threshold values, and the language (`locale`: `id`/`en`). Secrets (SMTP credentials) are not in the database but in the server environment.

**Access** — `users.role` (`user` or `admin`) and `user_permissions` (extra named permissions per account); see [01-architecture-overview.md](01-architecture-overview.md) section 9.
