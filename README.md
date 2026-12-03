# Kantong Ajaib

**Kantong Ajaib** ("Magic Pockets") is a personal budgeting web app built around a per-need **token** system. Each month your income is split into fixed-value tokens for every need (food, transport, savings, ...). Spending a token moves money between pockets, every movement is written to an immutable log, and each month ends with a saved summary you can learn from.

> All data in the seeders, screenshots and documentation is fictional demo data. Seeded accounts such as `demo@kantongajaib.test` exist for local development only.

## Why

Most budgeting apps categorize what you already spent. Kantong Ajaib works the other way round: you decide the limit per need first, and the app keeps a complete, tamper-evident trail of every rupiah that moves, so the history shows *how* you manage money, not just where it went.

## Features

- **Needs, categories and pockets**: Main Wallet, per-need token pockets, a Leftover pocket, a Savings pocket and a Shortfall pocket.
- **Monthly allotment**: split the salary into fixed-value tokens per need; the difference to the real price is recorded as change or shortfall.
- **Transactions**: record spending with a token, change, shortfall cover, extra token or "Other"; cancel with a reversing entry.
- **Savings loans**: cover a shortfall from savings and repay on your own schedule.
- **Fixed bills** with reminders and a bill fund.
- **Period close**: close a month into a stored snapshot; closed months are locked and late transactions are flagged.
- **Reports**: per-need trends, variance patterns and balance development (Chart.js).
- **Notifications**: in-app and email (immediate and daily digest), configurable per account.
- **Bilingual UI (English / Indonesian)** with per-account language, localized API errors and number formats.
- **Online-first PWA**, mobile-first, light/dark themes.
- **Roles and permissions** (`user` / `admin` plus named permissions) and CSV/SQL backups.

## Screenshots

Screenshots of the light and dark themes (mobile and desktop) will be published together with the public demo. Design rules are documented in [docs/architecture/04-design-system.md](docs/architecture/04-design-system.md).

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Laravel 13, PHP 8.3+, Sanctum (token auth), MySQL (production) / SQLite in memory (tests) |
| Backend quality | Pest, Pint |
| Frontend | React 19, TypeScript, Vite, TanStack Query, react-router, Chart.js, i18next / react-i18next |
| Frontend quality | Vitest, Testing Library, oxlint, Playwright (UI audit scripts) |
| Delivery | PWA (vite-plugin-pwa), GitHub Actions (tests, manual deploy), Nginx + PHP-FPM |

## Architecture and design decisions

One repository, one server: a Laravel API plus a React single-page app served from the same domain. All business rules live on the server; the SPA only shows data and sends intent. See [the architecture overview](docs/architecture/01-architecture-overview.md) and the [tech stack ADR](docs/architecture/00-tech-stack-adr.md).

- **Append-only ledger.** `pocket_logs` is never updated or deleted. This is enforced in code (a single `Ledger` service is the only writer) and by database triggers on MySQL and SQLite. Mistakes are fixed with a reversing entry that references the original.
- **Atomic movements.** Every movement between pockets happens in one database transaction, including system-triggered ones; there are no silent movements.
- **Tokens and allotment.** Each month's allotment stores *copies* of the need's values, so editing master data later never rewrites history.
- **Period close.** Closing a month stores a snapshot and locks the period. Closing, splitting the leftover and repaying savings only ever happen on explicit user input.
- **Needs and pockets are never deleted**, only deactivated or archived.
- **i18n (EN/ID).** Every UI string goes through `t()`. The API returns stable error *codes*; the backend (`lang/{en,id}`) and the frontend catalogs must agree, and tests enforce it. Money is sent raw and formatted by the receiving side. Old Indonesian route names redirect to the English ones.
- **RBAC and data isolation.** Permissions are enforced by `permission:<name>` middleware, never only by the UI. Data is scoped to the owning account (cross-account access returns 404), and an isolation sweep test walks every route to prove it. Admins cannot read other accounts' financial data.
- **Uniform API errors** with machine-readable codes, covered by contract tests.

## Getting started

Prerequisites: PHP 8.3+, Composer 2, Node.js 22+, and MySQL 8 (or SQLite for a quick start).

### Backend

```bash
cd backend
composer install
cp .env.example .env          # set DB_* (use DB_CONNECTION=sqlite for a quick start)
php artisan key:generate
php artisan migrate
php artisan db:seed --class=DemoSeeder   # optional fictional demo data
php artisan serve --port=8000
```

The demo seeder creates `demo@kantongajaib.test` with password `password` (fictional, local development only; it refuses to run in production).

### Frontend

```bash
cd frontend
npm ci
npm run dev                   # http://localhost:5173, proxies /api to 127.0.0.1:8000
```

`./dev.sh` (Git Bash / WSL) starts both on free ports.

## Testing

Run the full gate before sending a change:

```bash
# backend/
vendor/bin/pint --test
php artisan test

# frontend/
npm run lint
npx tsc -b
npx vitest run
npm run build
```

CI (`.github/workflows/tests.yml`) runs the backend on SQLite and on MySQL plus the frontend gate. The backend suite includes ledger invariants, API error and enum contracts, locale parity and the route-by-route isolation sweep.

## Project structure

```
backend/    Laravel API: app/Http, app/Services (business rules), app/Models, database, lang/{en,id}, tests
frontend/   React SPA: src/api, src/app, src/components, src/features, src/i18n, src/styles
deploy/     Server scripts (release, backup, Nginx rewrite, one-time setup)
docs/       Specification, PRDs, architecture, development notes (start at docs/INDEX.md)
dev.sh      Runs backend and frontend together for local development
```

## Documentation

Everything lives under [docs/](docs/INDEX.md): the [specification](docs/spec/specification.md), per-module [PRDs](docs/prd/README.md), [architecture](docs/architecture/README.md), the [codebase map](docs/development/codebase-map.md) and the [revision log](docs/development/revision-log.md). Older working notes and the revision log history are in Indonesian and kept for history.

## Deployment

Deployment is a manual GitHub Actions workflow (`.github/workflows/deploy.yml`). It needs the secrets `DEPLOY_KEY`, `DEPLOY_HOST`, `DEPLOY_USER` and the repository variable `DEPLOY_PATH`; server preparation is done once with `deploy/server-setup.sh` (`DOMAIN=your.domain bash deploy/server-setup.sh`).

## License

Released under the [MIT License](LICENSE).
