# Architecture Overview — Kantong Ajaib

**Status:** Draft · **Related:** [00-tech-stack-adr.md](00-tech-stack-adr.md)

> Sections that do not apply are marked `Not applicable — decided …` and recorded. Do not draw components the owner has not described.

## 1. Components

```mermaid
flowchart LR
    Browser["Browser / PWA<br/>(React + TypeScript SPA)"] -->|"/api (cookie session)"| API["Laravel application<br/>(API + scheduler)"]
    API --> DB[("MySQL")]
    API -->|SMTP| Email["Email"]
    Browser -. "caches the shell and read data" .-> SW["Service worker"]
```

- **SPA (`frontend/`)**: displays screens and sends the user's intent; contains no business rules.
- **Laravel API (`backend/`)**: applies all business rules in atomic transactions, writes the append-only log, serves the SPA's requests, and serves the SPA build.
- **Scheduler**: part of the Laravel application; triggers reminders (due dates, loans, Close period, thresholds).
- **MySQL**: the only data store (pockets, needs, allotments, log, summaries, notifications, configuration).
- **SMTP**: sends notification email; credentials live in the server configuration.
- **Service worker (PWA)**: caches the SPA shell and read data; online-first (Decision #58).

## 2. PRD Module → Component Mapping

The module list was confirmed by the owner (Decision #74); the mapping to components below is still `(assumed, confirm)`.

| PRD module (proposed) | Component / code area | Notes |
| --- | --- | --- |
| 01 Master data | `backend/` needs and categories domain, `frontend/` master screens | Initial seed of categories and notification types |
| 02 Pockets and log | `backend/` pockets and log domain (`Services\Ledger`) | Append-only log, balance can be recomputed |
| 03 Monthly allotment tokens | `backend/` allotment domain | Stores a copy of the values at approval |
| 04 Recording transactions | `backend/` transactions domain | Change, shortfall, extra tokens |
| 05 Shortfall and loans | `backend/` pockets domain (`Services\Bills\ShortfallPlanner`) | Single order on the server |
| 06 Leftover Pocket and Savings | `backend/` pockets domain | Savings buckets |
| 07 Fixed bills | `backend/` (`Services\Bills`) + scheduler | Due-date reminders |
| 08 Period close and history | `backend/` period domain (`Services\Periods`) | Summary snapshot, month locking |
| 09 Notifications and their settings | `backend/` (`Services\Notifications`) + scheduler + SMTP | Groups and types as data |
| 10 Accounts and settings | `backend/` authentication and configuration (`Services\Accounts`), `frontend/` settings screens | One account at first, data has an owner; period start date, email, configuration |
| 11 Reports | Chart.js + react-chartjs-2 (#91) | Built in Release 3 |

## 3. Code Structure

One repo with two parts (Decision #59):

```
backend/    Laravel application (API, scheduler)
frontend/   React + TypeScript SPA (PWA)
docs/       documentation
```

Inside each part (details and entry points in [codebase-map.md](../development/codebase-map.md)):

```
backend/
  app/
    Console/Commands/     artisan commands (account creation, access grant/revoke, notifications:run)
    Http/Controllers/     thin controllers, one per resource
    Http/Middleware/      SetLocale, EnsurePermission (alias `permission:`)
    Models/               Eloquent models; every row has an owner (user_id)
    Services/             business rules, grouped by domain:
      Ledger/ Notifications/ Periods/ Accounts/ Bills/
    Support/Errors/       ApiException, ValidationError, ApiErrorRenderer, ErrorMessage
    Support/Money.php     server-side rupiah formatting
  config/                 locales.php (supported languages), permissions.php (RBAC)
  lang/{id,en}/           server-side texts (errors, log, notifications, defaults, csv, mail, validation)
  tests/                  Pest tests, grouped per domain (Feature/<Domain>, Unit, Fixtures)
frontend/src/
  app/                    entry point, Shell (navigation), routes, legacy redirects
  api/                    API client (api.ts) and types
  features/               screens per domain (allotment, auth, bills, home, log, needs,
                          notifications, period, pockets, reports, settings, system, transactions)
  components/             shared UI (ui.tsx, Icon, Toast, Skeletons, LanguageSwitch, ...)
  lib/                    pure helpers (money, format, amountInput, calcToken, theme)
  styles/                 tokens.css (design tokens) and index.css
  i18n/                   react-i18next setup and locales/{id,en}.json catalogs
  test/                   test setup
```

## 4. Interfaces

- **UI**: a responsive SPA that can be installed on a phone screen (PWA).
- **API**: JSON under `/api`, same origin as the SPA, cookie-session authentication `(assumed, confirm)`.
- Error responses use one uniform shape (section 6). API contract format and versioning: <!-- FILL: not yet decided. -->

## 5. Non-Functional Requirements

- **History integrity** (Decision #52): append-only log, allotments store a copy of the values, no permanent deletion, month summaries are snapshots, balances can be recomputed from the log.
- **Atomic**: every movement between pockets happens in one database transaction (both sides change, or neither does).
- **Online-first**: recording needs a connection; full offline work is outside the initial scope.
- **Privacy and secrets**: SMTP credentials in the environment; no secrets in the repo.
- **No push notifications.**
- Performance and other needs: not stated by the owner.

## 6. Error Handling

Every API error uses one shape: `{message, code, params?, errors?}` (`errors` only for validation errors, status 422).

- **`code`** is a stable, dot-separated key (for example `auth.invalid_credentials`, `pocket.insufficient_balance`, `validation.failed`). It is the contract between server and SPA; the SPA never parses `message`.
- **`message`** is already rendered in the request language from `backend/lang/{id,en}/errors.php`; `params` carries the values used in the text (money amounts are sent raw and formatted by the language catalog).
- Domain errors are thrown as `ApiException` (status, code, params) or `ValidationError` (field, code, params); both render themselves.
- `ApiErrorRenderer` (registered in `bootstrap/app.php`) handles everything else for API requests: unauthenticated (401 `auth.unauthenticated`), forbidden (403 `auth.forbidden`), missing model or route (404 `resource.not_found` / `route.not_found`), wrong method (405), CSRF (419), throttling (429 `rate.too_many_requests`, with `Retry-After`), other client errors (`http.client_error`), and unexpected errors (500 `server.error`). It never leaks stack traces, class names, or SQL.
- The SPA turns `code` into text from its own catalog (`errors.<code>` in `frontend/src/i18n/locales/*.json`, via `errorText`); a backend test checks that both catalogs cover the same codes. Network failures use the synthetic code `network.offline`, and the `system` feature shows dedicated pages (forbidden, not found, server error, offline) for the corresponding failures.

## 7. Scale & Reliability

One user at the early stage; the data design is ready for multiple users (every row has an owner). Larger scale: not yet defined. Backup: automatic daily backup on the server (on the VPS and off the VPS) and manual through a download button in the app; restoring must be tested (Decision #82). Details: keep 30 days, off-VPS copy to Google Drive or Dropbox, .sql.gz and ZIP-of-CSV downloads, email on failure (Decision #90).

## 8. Internationalization (i18n)

The app ships in Indonesian (`id`) and English (`en`).

- **Front end:** `react-i18next`. Each `frontend/src/i18n/locales/<code>.json` file is one language; adding a language means adding its file. Number and date formats follow the active language (`Rp 1.250.000` for `id`, `Rp 1,250,000` for `en`; short forms `rb/jt/M` vs. `K/M/B`), and `parseAmount` is language-aware.
- **Front-end locale resolution (`detectLocale`)**, in order: the locale stored on the account (`user_settings.locale`), then `localStorage` (`kantong-locale`), then the browser language (`id*` → `id`, other supported codes as-is), then the fallback `en`. `LanguageSwitch` changes the language locally (and remembers it in `localStorage`); choosing a language in Settings also saves it to the account, and the account language is applied after sign-in.
- **Backend:** Laravel `lang/{id,en}/` files (`errors`, `log`, `notifications`, `defaults`, `csv`, `mail`, `validation`). Supported languages, the default (`en`), and the legacy default for accounts without a settings row (`id`) are in `config/locales.php`.
- **Backend locale resolution (`SetLocale` middleware, on all API routes):** a signed-in user's `user_settings.locale`; otherwise the `Accept-Language` header (`id`/`en`); otherwise the default. The SPA sends `Accept-Language` with every request. Unknown routes skip the middleware, so `ApiErrorRenderer` resolves the locale itself.
- **Stored text stays language-neutral.** Reasons in `pocket_logs` are stored as `reason_key` + `reason_params` (JSON) and notifications as `type` + `params`; they are rendered in the reader's language (`LogPresenter`, `NotificationText`). Old rows without a key show their stored `reason` as-is. Default category and pocket names come from `lang/{id,en}/defaults.php`; CSV labels and email texts also follow the account language.

## 9. Access Control (RBAC)

- **Data isolation first:** every financial row belongs to a user (`user_id`) and every query is scoped to the signed-in user. A role never grants access to another account's financial data.
- **Roles:** `users.role` is `user` (default) or `admin`; the list is in `config/permissions.php`.
- **Permissions:** named permissions such as `backup.export`. An account has a permission if its role grants it (`config/permissions.php`) or if it has a row in `user_permissions`. `User::hasPermission()` merges both.
- **Enforcement:** the `permission:<name>` route middleware (`EnsurePermission`); a missing permission returns 403 `auth.forbidden`. Example: the backup routes use `permission:backup.export`. The SPA also hides what the account cannot use, but the server is the guard.
- **Changing roles and permissions** is an operator action only, through `php artisan access:grant` and `access:revoke`; `role` is not mass-assignable and there is no API for it.
