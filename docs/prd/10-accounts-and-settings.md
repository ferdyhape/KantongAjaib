# PRD: Accounts and Settings

**Status:** Draft (awaiting owner review) · **Source:** Specification sections 2, 12, 14 · **Release:** 1 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** The app stores personal financial data, so only the owner may get in, and several settings (period start date, email, thresholds) are used by many modules but have no home yet.
**Proposed Solution:** A single owner account with login, and one settings page that stores user configuration in the database.
**Success metrics trail:** no metrics are defined yet.

## 2. User Stories & Acceptance Criteria

**US1 — Signing in to the app**
As the money's owner (one type of user), I want to sign in with my account, so my financial data cannot be opened by others.

- [ ] There is only one account at the start (resolved 2026-12-01, #51).
- [ ] Every piece of data created has an owner (account) from the start, so it can be extended to multi-user (#51).
- [ ] Without login, no data can be read or changed through the API.
- [ ] Login with email and password (resolved 2026-12-01, #76).
- [ ] Registration is available in the app (#174, replacing the initial rule #76 "no registration page"). Registrants must verify their email with a 6-digit OTP code before signing in.
- [ ] After registering, the user is not yet logged in and is directed to the code screen; they enter the app only after the code is correct (#174).
- [ ] The code is valid for 10 minutes, with at most 5 wrong attempts, and resending has a 60-second cooldown (#174, my decision, can be changed).
- [ ] Logging in to an unverified account sends a new code and directs to the code screen. Registering with the email of an unverified account overwrites that empty account (#174).
- [ ] Accounts that existed before this feature are marked verified automatically (#174).
- [ ] A forgotten password is recovered by email (password reset); a successful reset also marks the email as verified (#174).
- [ ] Sending the code needs SMTP credentials (`MAIL_*`) in the server `.env`; without them new registrants do not receive the code.
- [ ] Passwords are stored as a hash, never in plain text `(assumed, confirm: standard practice, not stated by the owner)`.
- [ ] Accounts have a role, `user` or `admin` (default `user`), stored in `users.role` and changed only by the operator via `php artisan access:grant`. A role never grants access to another account's financial data. Named permissions (e.g. `backup.export`) come from the role (`config/permissions.php`) or are granted per account. (Shipped after this PRD was drafted; this replaces "no roles".)

**US2 — Setting the period start date**
As the money's owner, I want to set the period start date, so a "month" follows my payday cycle.

- [ ] The default is day 1 (resolved 2026-12-01, #71).
- [ ] A period runs from the start date to the day before the same date in the next month (#71). Example: start date 25, period 25 January to 24 February.
- [ ] The start date is limited to 1–28 `(assumed, confirm)`.
- [ ] A change of start date takes effect from the next period; the running period and closed periods do not change `(assumed, confirm)`.

**US3 — Setting the email address for notifications**
As the money's owner, I want to store a destination email address, so email notifications go to the right address.

- [ ] The email address is stored in the database as user configuration (#22, #24).
- [ ] The address is not used until module 09 (Release 4) is available, but it can be entered from Release 1.

**US4 — Setting the Leftover Pocket suggestion threshold**
As the money's owner, I want to enter a Leftover Pocket threshold amount, so I am reminded when thrift results pile up.

- [ ] The threshold is a fixed amount entered by the owner (resolved 2026-12-01, #37). (Stored as `leftover_threshold`.)
- [ ] If the threshold has not been entered, the suggestion is inactive (#50).
- [ ] The value is stored from Release 1; the suggestion itself only appears at Period Close (Release 2) and through notifications (Release 4).

**US5 — Setting the time zone and sending hour**
As the money's owner, I want to set the time zone and sending hour, so reminders arrive at a useful time and do not shift by a day.

- [ ] The owner enters one time zone and one default sending hour; there is no default time zone (resolved 2026-12-01, #81).
- [ ] The hour for specific notification types may be changed from the default hour (set in the notification settings, module 09) (#81).
- [ ] The time zone also determines the day boundary for D-3 and D-0, the "once per day" reminder, and the period dates `(assumed, confirm)`.
- [ ] The value is stored from Release 1 and fully used in Release 4.

**US6 — Downloading a backup**
As the money's owner, I want to download all my data at any time, so my history is safe even if the server has problems.

- [ ] There is a "Download backup" button in settings that provides all of the owner's data (resolved 2026-12-01, #82). (It requires the `backup.export` permission, which the `admin` role has.)
- [ ] The automatic daily backup on the server (on the VPS and off the VPS) is part of server setup, not a screen feature (#82).
- [ ] Restoring from a backup is tested before the app is used for real data (#82).
- [ ] Backup (Decision #90): keep 30 days; off-VPS copy to Google Drive or Dropbox; manual downloads in .sql.gz format and a ZIP of CSVs per table; email to the owner if the automatic backup fails. (The SQL backup is only available on MySQL: `backup.mysql_only`.)

**US7 — Storing the payday and estimated amount**
As the money's owner, I want the app to remind me to record my salary, so income history is complete without automatic recording.

- [ ] The owner may enter the payday and an estimated salary amount (optional) in settings (resolved 2026-12-01, #85).
- [ ] The values are stored from Release 1; the reminder and the quick "Record salary" button appear through notifications in Release 4 (module 09).
- [ ] The quick button opens the salary recording form with an editable estimated amount; recording remains manual (#85).

**US8 — Choosing the app language** (shipped after this PRD was drafted)
As the money's owner, I want to choose the app language, so I can read it in English or Indonesian.

- [ ] The language is stored per account (`user_settings.locale`, `en` or `id`; accounts that existed earlier use `id`) and applies to the UI, notification text, email text, and default category and pocket names.
- [ ] Number display follows the language: Indonesian `Rp 1.250.000`, English `Rp 1,250,000`.

## 3. Functional Requirements

**Must (P0):** login for a single account; period start date setting; email address setting; every piece of data owned; backup download button.
**Should (P1):** Leftover Pocket suggestion threshold; default loan bucket (#78); default time zone and sending hour (#81); payday and estimated salary amount (#85); a place for the default notification threshold figures (#48) and notification preferences, filled in Release 4.

## 4. Non-Functional Requirements

- **Secrets:** SMTP credentials and other secrets only in server configuration (environment), not in the repo and not in the database (#24, hard constraint 9 in AGENTS.md).
- **Online-first:** changing settings requires a connection (#58).
- **Rules on the server:** value-range checks (e.g. start date 1–28) are done on the server, not only in the SPA (hard constraint 1).
- **Uniform API errors:** error responses have the shape `{message, code, params?, errors?}` with stable codes (e.g. `auth.invalid_credentials`, `auth.forbidden`, `validation.failed`); the SPA shows a translated message for each code. The SPA also has system pages for not found, no access, server error, and offline.

## 5. Dependencies

- Depends on: Phase 0 (setup).
- Used by: modules 02 and 08 (periods), 09 (email, preferences, thresholds), 06 (Leftover Pocket threshold).

## 6. Open Questions

- No open questions remain for this module (O16 answered, Decision #76).

## Assumptions and gaps

- Laravel cookie session for login `(assumed, confirm)` (ADR-001).
- Period start date 1–28 and changes taking effect in the next period `(assumed, confirm)` (#71).
