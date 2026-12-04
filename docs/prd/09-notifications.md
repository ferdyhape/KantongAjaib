# PRD: Notifications and Their Settings

**Status:** Draft (awaiting owner review) · **Source:** Specification section 14 (and #21–#26, #29, #37, #45–#49, #55, #56) · **Release:** 4 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** Many things in this app need to be remembered on time (loans, due dates, low tokens, Period Close), but the owner does not want to be disturbed too often and does not want automatic actions behind their back.
**Proposed Solution:** A general notification system with two channels (in-app and email via SMTP), grouped types, two-level settings (group and type), and thresholds that can be set per need.
**Success metrics trail:** no metrics are defined yet.

## 2. User Stories & Acceptance Criteria

**US1 — Receiving notifications in the app**
As the money's owner, I want to see a list of notifications in the app, so I know what needs attention.

- [ ] A notification list with a new or read status (resolved 2026-12-01, #22).
- [ ] Each notification has a type, group, message, and a link to the related data (pocket, token, or log entry) (#21).
- [ ] A notification only informs; it does not change data. The log remains the source of truth (#21).
- [ ] No push to the device (#22, #64).

**US2 — Receiving notifications by email**
As the money's owner, I want certain notifications to reach my email, so they are not missed even when the app is not open.

- [ ] Email is sent through SMTP to the address entered in settings (module 10) (#22).
- [ ] **Important types** are sent immediately one by one; **other types are combined** into a daily digest (#56). Important types can be configured per type.
- [ ] Proposed initial important types: loan outstanding, Shortfall Pocket depleted, due date reminder, Period Close reminder `(assumed, confirm)` (#56).
- [ ] Email content may include amounts related to the notification, but **not** the overall total balance (#47).
- [ ] Email records nothing by itself; action buttons are links that open a form in the app (#29).
- [ ] Sending time: one default hour and one time zone entered by the owner in settings (module 10) apply to all reminders and the daily digest; the owner may change the hour for specific types (resolved 2026-12-01, #81).
- [ ] There is no default time zone; if not yet entered, emails and time-based reminders are not sent until the owner enters it `(assumed, confirm)`.
- [ ] Prevention of repeated sending: one reminder per type per period, except types with their own frequency rule below (#22).
- [ ] Email text is rendered in the account's language (English or Indonesian), like in-app notification text.

**US3 — Configuring notifications at two levels**
As the money's owner, I want to configure notifications per group and per type, so new types add no burden and important things still remind me.

- [ ] Options per group and per type: **off** (`off`), **in-app only** (`app`), or **in-app + email** (`email`) (#23, #24).
- [ ] The group setting is the base; a type can override it; a type that is not overridden follows its group (#24).
- [ ] A new type added later automatically follows its group's setting (#24).
- [ ] Groups and types, with their defaults, are stored as **data** in the database and loaded through seeding (#23, #24).

**US4 — Setting notification thresholds**
As the money's owner, I want the "running low" threshold set per need, so it is fair to needs with different numbers of tokens.

- [ ] The threshold is set per need; its unit is chosen by the owner: a percentage of that period's allotment, or a number of tokens (#25, #26).
- [ ] If a need does not set a threshold, the default percentage from the notification type is used (#26).
- [ ] The default threshold figures are entered by the owner through configuration in the database, not hard-coded; initial examples: running low 20%, Shortfall Pocket low 30% (#48).

**US5 — Initial notification types**
As the money's owner, I want notification types grouped, so their settings are not one long list.

Groups: **Loans, Token, Pockets, Fixed Costs, Schedule** (#49) (keys `loans`, `token`, `pockets`, `fixed_costs`, `schedule`).

| Group | Type | Trigger rule | Source |
| --- | --- | --- | --- |
| Loans | Loan outstanding (`loan_outstanding`) | At the start of each period and every 7 days while unpaid; can be snoozed 7 days | #45 |
| Token | Token running low (`token_low`) | Once per need per period when crossing the threshold | #55 |
| Token | Token depleted (`token_depleted`) | Once when tokens reach zero | #55 |
| Pockets | Leftover Pocket accumulating (`leftover_accumulating`) | Once when the balance crosses the fixed amount threshold, then again at every Period Close while still above the threshold; inactive if the threshold has not been set | #37, #50 |
| Pockets | Shortfall Pocket low or depleted (`shortfall_pocket_low`, `shortfall_pocket_depleted`) | When the balance crosses the threshold or reaches zero `(assumed, confirm)` | #21, #48 |
| Pockets | Leftover Pocket covering the Shortfall Pocket (`leftover_covering_shortfall`) | When a cover occurs `(assumed, confirm)` | #21 |
| Pockets | Main Wallet balance low (`main_balance_low`) | Threshold not yet determined `(assumed, confirm)` | #21 |
| Fixed Costs | Due date reminder (`bill_due`) | D-3 and D-0 (configurable per need); if missed D+1 and then stop; quick "Record payment" button | #29, #46 |
| Schedule | Time for Period Close (`period_close_due`) | At the end of the period | #34 |
| Schedule | New period allotment not yet created (`allotment_missing`) | When the previous period is closed but the allotment has not been created `(assumed, confirm)` | #21 |
| Schedule | Salary reminder (`salary_reminder`) | On the payday entered by the owner: "Has your salary arrived?" with a quick "Record salary" button that opens a form with an editable estimated amount; recording remains manual | #85 |

- [ ] Types marked `(assumed, confirm)` come from initial proposals not yet approved by the owner; types without the mark have been decided.

## 3. Functional Requirements

**Must (P0):** in-app notification list; SMTP email; two-level settings; types and groups as data; scheduler; reminders for loans, tokens, due dates, and Period Close.
**Should (P1):** email daily digest; per-need threshold; Leftover Pocket accumulating suggestion; types marked as assumed.

## 4. Non-Functional Requirements

- **Secrets:** SMTP credentials in server configuration (environment), not in the repo or database (#22, #24).
- The **scheduler** runs as a service on the server and restarts automatically if it dies (ADR-001).
- Triggers are computed on the server; the SPA only displays.
- No push notifications.
- Notification text is rendered from stored parameters (`params`) in the account's language; the stored title and body serve only as a fallback.

## 5. Dependencies

- Depends on: modules 10 (email, preferences, default figures), 01 (need thresholds), 03 (allotment, tokens), 06 (Leftover Pocket), 07 (due dates), 08 (Period Close), 05 (loans).
- Built last (Release 4); before that, the Period Close and due date reminders are only on-screen markers.

## 6. Open Questions

- There are no open questions about sending time and time zone (O21 answered, Decision #81).
- The thresholds for "Main Wallet balance low" and "Shortfall Pocket low" (percentage or amount) have not been determined `(assumed, confirm)`.

## Assumptions and gaps

- Notification types marked `(assumed, confirm)` in the US5 table.
- Password reset by email could be added in Release 4 (#76), not yet decided. (Since shipped: password reset by email is available, see module 10, #174.)
