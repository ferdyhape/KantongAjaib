# Codebase Map

A guide to finding entry points and responsibilities in the code, without listing every file. Paths are relative to the repository root.

> **Section rule:** write `Not applicable — decided …` for sections that do not fit.

**Status:** all roadmap phases through Phase 9 are implemented (see the tracker in [checklist.md](checklist.md)); the code is in English (identifiers, routes, enum values, API keys) and the UI is bilingual (Indonesian and English).

## Entry Points

One repo with two parts (Decision #59):

```
backend/    Laravel application (API, scheduler)
frontend/   React + TypeScript SPA (PWA)
deploy/     server scripts (release, database backup, Nginx rewrite, server setup)
docs/       documentation
```

Run locally (two terminals):

- `cd backend; php artisan serve --port=8000` (needs MySQL; copy `.env.example` to `.env`, fill in `DB_PASSWORD`, then `php artisan migrate`).
- `cd frontend; npm run dev` (port 5173, proxies `/api` to 127.0.0.1:8000; change it with `-- --port`).

Entry points:

- Backend: `backend/routes/api.php` (all API routes), `backend/bootstrap/app.php` (middleware aliases, API error rendering), `backend/routes/console.php` (scheduler: `notifications:run` hourly).
- Frontend: `frontend/src/app/main.tsx` (bootstrap), `frontend/src/app/App.tsx` (routes), `frontend/src/app/Shell.tsx` (frame, navigation, back links).

## Areas and Responsibilities

- **`backend/`:** business rules, atomic transactions, append-only log, scheduler, SMTP email, API.
- **`frontend/`:** screens and interaction; no business rules.

### Backend (`backend/app`)

- `Http/Controllers/`: thin controllers, one per resource (`Allotment`, `Auth`, `Backup`, `Bill`, `Category`, `Loan`, `Log`, `Need`, `Notification`, `PeriodClosing`, `Pocket`, `Report`, `Settings`, `Transaction`, `Transfer`). Rules live in services, not here.
- `Http/Middleware/`: `SetLocale` (request language, see [architecture overview](../architecture/01-architecture-overview.md) section 8) and `EnsurePermission` (route alias `permission:<name>`, section 9).
- `Services/`, grouped by domain:
  - `Ledger/`: `Ledger` (the only writer of pocket movements and the append-only log), `PocketBalance`, `LogPresenter`, `LogReason`, `PocketLogVocab` (maps old stored values on read).
  - `Bills/`: `BillFund` (bill fund and the reminder guard), `ShortfallPlanner` (suggested order for covering a shortfall).
  - `Periods/`: `PeriodService`, `PeriodClosing` (Close period and snapshot), `Report`, `SnapshotVocab`.
  - `Notifications/`: `NotificationEngine` (triggers and effective configuration), `NotificationMailer` (important email immediately, daily digest), `NotificationText` (renders text from `lang/{id,en}/notifications.php`).
  - `Accounts/`: `AccountDefaults` (default categories and pockets for a new account), `EmailVerification` (OTP).
- `Support/Errors/`: `ApiException`, `ValidationError`, `ApiErrorRenderer`, `ErrorMessage` (uniform API errors, see overview section 6). `Support/Money.php`: server-side rupiah formatting.
- `Models/`: Eloquent models; `User` carries `role` and the permission helpers, `UserPermission` is the per-account permission row, `UserSetting` holds settings including `locale`.
- `Console/Commands/`: `account:create`, `account:reset-password`, `access:grant`, `access:revoke`, `notifications:run`.
- `backend/config/`: `locales.php` (supported languages), `permissions.php` (roles and permissions).
- `backend/lang/{id,en}/`: server-side texts: `errors`, `log`, `notifications`, `defaults`, `csv`, `mail`, `validation`.

Flows, by example:

- Allotment: `AllotmentController` + `PeriodService` + `Ledger` (backend); `features/allotment/AllotmentPage.tsx` (frontend).
- Transactions: `TransactionController` + `ShortfallPlanner` + `LoanController` (backend); `features/transactions/RecordSheet.tsx` (Record sheet and the cover-shortfall step, opened from the FAB in `Shell.tsx`), `TxnList.tsx` (list and cancellation on Home), the Loans section and `RepayForm` in `features/pockets/SavingsPage.tsx`.
- Fixed bills: `Services/Bills/BillFund.php`, `BillController`; the reminder guard is called in `TransactionController`, `TransferController`, and `AllotmentController`. Frontend: `features/bills/BillsPage.tsx` and `features/home/ReminderGate.tsx` (the `useReminderGate` hook for every action that can trigger a 409 reminder).
- Period close: `Services/Periods/PeriodClosing.php`, `PeriodClosingController`, table `period_closings`; frontend `features/period/PeriodClosePage.tsx`, `PeriodHistoryPage.tsx`, `PeriodSummary.tsx`.
- Reports: `Services/Periods/Report.php`, `ReportController` (`GET /api/reports`: `from`, `to`, `last`, `basis`); frontend `features/reports/ReportsPage.tsx` (Chart.js, loaded lazily).
- Notifications: `NotificationEngine`, `NotificationMailer`, command `notifications:run` (hourly), `NotificationController` (`/api/notifications`, `/api/notification-prefs`); frontend `features/notifications/NotificationsPage.tsx`, `NotificationPrefsPage.tsx`, the bell in `Shell.tsx`.

### Frontend (`frontend/src`)

- `app/`: `main.tsx`, `App.tsx`, `Shell.tsx`, and `LegacyRedirects.tsx` (every old Indonesian route redirects to the English one, keeping params, query, and hash).
- `api/api.ts`: API client, types, and `ApiError` (with `code`); sends `Accept-Language`.
- `features/<domain>/`: screens per domain: `allotment`, `auth`, `bills`, `home`, `log`, `needs`, `notifications`, `period`, `pockets`, `reports`, `settings`, `system` (error, forbidden, not-found, and offline pages), `transactions`.
- `components/`: shared UI: `ui.tsx` (fields, sheets, `Switch`, `PageTitle`, `Amt`, ...), `Icon`, `Toast`, `Skeletons`, `PullToRefresh`, `LanguageSwitch`.
- `lib/`: pure helpers (`money`, `format`, `amountInput`, `calcToken`, `theme`).
- `styles/`: `tokens.css` (color/spacing/typography tokens: light, dark, auto) and `index.css` (base and component styles).
- `i18n/`: `index.ts` (react-i18next setup, locale detection, formatters), `apiText.ts` (API error codes and log reasons rendered from the catalog), `locales/{id,en}.json`.
- `test/`: test setup.

## Tests

- Backend: Pest in `backend/tests`, grouped per domain: `Feature/{Accounts,Bills,Ledger,Notifications,Periods,Reports,Safety,System}`, `Unit`, and `Fixtures/golden`. `Feature/Safety` holds the safety-net suites (API errors, enum contract, golden API responses, isolation sweep, ledger invariants, locale, migrations). Run with `cd backend; php artisan test`; tests use in-memory SQLite, not MySQL (CI also runs the suite against MySQL).
- Frontend: Vitest + React Testing Library, `*.test.ts(x)` next to the code (`cd frontend; npm test`); lint with `npm run lint`; UI audits with Playwright scripts in `frontend/e2e`.
- Test data: `cd backend; php artisan db:seed --class=DemoSeeder` creates the account `demo@kantongajaib.test` / `password` with a sample allotment and transactions (non-production only). `StressSeeder` creates large and extreme data for layout checks.

## Maintenance

Update this file in the SAME change that adds or removes an entry point, or changes the responsibility of a core file. Describe responsibilities and relationships, not a list of files.

## Running Everything

`./dev.sh` from the root (Git Bash/WSL): automatically picks two free ports, starts the backend and frontend, sets up the Vite proxy and SANCTUM_STATEFUL_DOMAINS, then prints the app URL. Ctrl+C stops both.

## UI

- `frontend/src/styles/tokens.css`: color/spacing/typography tokens. `index.css`: base and component styles.
- `app/Shell.tsx`: frame + navigation (including `backTarget()` / `originLabel()` for back links); `lib/theme.ts`: theme switch.
- UI polish (#111): `features/transactions/HistoryPage.tsx` (paginated `/history`), `TxnList.tsx` (with the skeleton rows), the skeleton/page-in/stagger/shortcuts/fold classes in `index.css`.
- UX (#112-#117): `components/Toast.tsx` (`ToastProvider`/`useToast`, cancel transaction), `components/Skeletons.tsx` (`SkHero`/`SkRows` matching the layout), pull-to-refresh (`components/PullToRefresh.tsx`, used in `Shell.tsx`), quick amount chips in `TextField` (`ui.tsx`), day headings in `TxnList`.
