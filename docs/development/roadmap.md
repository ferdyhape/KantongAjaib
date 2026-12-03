# Development Roadmap — Kantong Ajaib

**Status:** Draft · **Related:** [checklist.md](checklist.md), [git-workflow.md](git-workflow.md), [revision-log.md](revision-log.md)

Phases are ordered by **module dependency**, not business priority.

> **Section rule:** phases the owner has not confirmed are marked `Status: not confirmed`; phases that do not apply are marked `Not applicable — decided …`. Fill in a phase only from the owner's answers and the confirmed stack.

## How to Use

- Each phase has a goal, PRD modules, dependencies, and a Definition of Done.
- Track per phase here; task detail lives in [checklist.md](checklist.md); decisions go to the revision log BEFORE writing code; progress goes to the work log.

## What Is Confirmed and What Is Not

- **Confirmed by the owner (2026-12-01):** the module list and the split into four releases (Decisions #74, #75, and #89, which puts reports in Release 3 and notifications in Release 4); see the [PRD README](../prd/README.md).
- **Not confirmed `(assumed, confirm)`:** the phase breakdown and the module order inside Release 1, which I derived from dependencies: Accounts and settings first as the foundation, then master data and pockets, then the Leftover Pocket and Savings (needed by the allotment and shortfall coverage), then the allotment, then transactions and shortfall coverage.
- **Not filled in:** task items and the Definition of Done for each phase (waiting for the per-module PRDs).

## Phase 0 — Setup `Status: confirmed (#94), in progress`

**Goal:** prepare the project foundation for the confirmed stack.
- [ ] Create `backend/` (Laravel) and `frontend/` (React + TypeScript), connected to a local MySQL.
- [ ] Decide and record versions and libraries in [ADR-001](../architecture/00-tech-stack-adr.md).
- [ ] Create the `develop` branch and set up the remote.
- [ ] Set up daily automatic backups (on the VPS and off the VPS) and test restoring them before real data is used (Decision #82).

**Definition of Done** `(assumed, confirm)`: the empty app runs locally; `backend/` serves `/api/health` and passes the Pest tests; `frontend/` calls that endpoint through TanStack Query and passes the Vitest tests; automatic backup and the restore test follow before real data is used.

## Release 1 — Money Core `Status: phase order not confirmed`

Release 1 is done when the owner can use the app from salary through daily recording and shortfall coverage, without notifications.

### Phase 1 — Accounts and settings
**PRD module:** 10. **Dependencies:** Phase 0. **Definition of Done:** the owner can sign in/out and save and read settings (start day 1-28, email, thresholds, time zone, time, payday); the API rejects requests without a login; accounts are created through a server command (assumed, confirm).
- [x] Login/logout/me API (Sanctum cookie) and settings, with Pest tests
- [x] `account:create` and `account:reset-password` commands (#76)
- [x] Sign-in and settings screens in the SPA, with Vitest tests
- [x] Backup download buttons (.sql.gz and CSV ZIP, #90)
- [ ] Manual end-to-end test in the browser and owner confirmation

### Phase 2 — Master data and pockets `Status: scope confirmed (#98), in progress`
**PRD modules:** 01, 02. **Dependencies:** Phase 1. **Definition of Done:** the owner can create, edit, and archive categories and needs (no permanent delete); the initial categories are seeded; each need has a Token Pocket (or Shortfall); the pocket list shows balances computed from the log; the log cannot be edited or deleted (enforced in the database); all of it passes the Pest and Vitest tests.
- [x] Migrations, models, and seeds (categories, needs, pockets, log)
- [x] Category, need, pocket, and log APIs, with Pest tests
- [x] Screens to manage needs and pockets on Home (new categories via the API; a category screen follows), with Vitest tests
- [ ] Manual test and owner confirmation

### Phase 3 — Leftover Pocket and Savings `Status: scope confirmed (#103), in progress`
**PRD module:** 06. **Dependencies:** Phase 2. **Definition of Done:** the owner can create, edit, set targets for, and archive (zero balance) savings buckets; move money from the Main Wallet to a bucket, between buckets, and from the Leftover Pocket to the Main Wallet or a bucket; withdraw from the Leftover Pocket for an Expense or Other; all of it is atomic and recorded in the log; the Savings tab shows the buckets and the Leftover Pocket; passes the Pest and Vitest tests. The Loans figure follows in Phase 5.
- [x] Migrations and savings bucket API
- [x] Transfer and Leftover Pocket withdrawal API, with Pest tests
- [x] Savings tab in the SPA, with Vitest tests
- [ ] Manual test and owner confirmation

### Phase 4 — Monthly allotment tokens `Status: scope confirmed (#104), in progress`
**PRD module:** 03. **Dependencies:** Phase 2, 3 (savings lines use buckets). **Definition of Done:** the owner can build a draft allotment (from scratch, copy the previous period, template), save and resume it, and approve it so that money moves atomically from the Main Wallet to the need pockets and buckets (rejected if it exceeds the balance or the previous period is not closed), save a template, and add or reduce the allotment mid-period; the Allotment screen opens from Home; passes the Pest and Vitest tests. The loan dialog follows in Phase 5.
- [x] Migrations, periods, and allotment API with Pest tests
- [x] Allotment page in the SPA with Vitest tests
- [ ] Manual test and owner confirmation

### Phase 5 — Recording transactions and shortfall coverage
**PRD modules:** 04, 05. **Dependencies:** Phase 2, 3, 4. **Definition of Done:** the owner can record token use (change to the Leftover Pocket, shortfall and extra tokens through the shortfall coverage dialog), Other expenses, and backdated transactions, and can record and cancel through a reversing entry; a loan from savings is recorded as negative and can be repaid manually; all of it is atomic and recorded in the log; passes the Pest and Vitest tests (#105).
- [x] Migrations and API for transactions, shortfall coverage, and loans with Pest tests
- [x] Record transaction sheet, coverage dialog, Loans, and History in the SPA with Vitest tests
- [ ] Manual test and owner confirmation

## Release 2 — Fixed Bills and Close Period `Status: not confirmed`

Must be done before the first period ends (Decision #34).

### Phase 6 — Fixed bills
**PRD module:** 07. **Dependencies:** Phase 2, 5. Due-date reminders use notifications (Release 4), so for now the bill fund reminder lives inside the app. **Definition of Done:** the owner can mark fixed needs with direct payment or token, see the current period's bill list with status and due date (editable per period), record payments with a free amount, and get the bill fund reminder once per day before an action that lowers the Main Wallet below it; passes the Pest and Vitest tests (#107).
- [x] Migrations and API for bills, the bill fund, and the reminder with Pest tests
- [x] Bills screen, reminder dialog, estimated amount in the need form, and the two items deferred from Phase 5 in the SPA with Vitest tests
- [ ] Manual test and owner confirmation

### Phase 7 — Close period and history
**PRD module:** 08. **Dependencies:** Phase 2 through 6. **Definition of Done:** a manual Close period runs atomically with a stored summary snapshot, the period is locked, history can be reopened, and CSV export works (decision #109).
- [x] Backend: preview and period close (leftover tokens and Shortfall to the Leftover Pocket, Main buckets, closed_at, snapshot) with Pest tests.
- [x] Lock on closed periods and a warning for unpaid token bills.
- [x] SPA: Close Period screen, history and snapshot detail, period-end marker on Home, CSV export, with Vitest tests.
- [x] The seeder can prepare a period that can be closed; the owner tests manually.

## Release 3 — Reports `Status: release order confirmed (#89), phase contents not yet`

Reports need several closed periods for trends to show; built after Release 2 so summary snapshots exist.

### Phase 8 — Cross-period reports
**PRD module:** 11. **Dependencies:** Phase 7 (summary snapshots), 2 through 6. The chart library decision (a new dependency) is made at the start of this phase (O2). **Definition of Done (#110):**
- [x] Backend: report A (trend per need), C (variance), D (balance) from the log and snapshots, period range, backdated flag, event-date mode, provisional current period; does not change data
- [x] SPA: Reports screen (tables and Chart.js charts, quick and custom ranges, mobile responsive)
- [x] The demo seeder has enough closed periods to show trends (DemoSeeder: 5 months, 4 closed)
- [x] Pest and Vitest tests pass

## Release 4 — Notifications `Status: release order confirmed (#89), phase contents not yet`

Before Release 4, reminders (Close period, due dates, salary, loans) are only on-screen markers.

### Phase 9 — In-app notifications and email
**PRD module:** 09. **Dependencies:** Phase 1 and the modules that trigger them (3, 6, 7, 8). **Definition of Done:** in-app notifications + SMTP email (important ones immediately, the rest as a daily digest) with settings per group and per type (#130).
- [x] 12 notification types, dedupe, trigger engine, bell + list, settings page.
- [ ] Owner manual test; cron/schedule:work and MAIL_* on the VPS.

## Final Phase — Release or Handoff

<!-- FILL: not discussed yet; the app is used personally on the owner's VPS. Decide whether there is a release step. -->

Owner decisions (session 2026-12-02):

- **Hosting:** own VPS with **aaPanel** (Nginx, PHP 8.3, MySQL 8, managed through the panel).
- **Access:** one domain `kantong-ajaib.ferdyhape.com` for the SPA and API (`APP_URL=https://kantong-ajaib.ferdyhape.com`, `SANCTUM_STATEFUL_DOMAINS=kantong-ajaib.ferdyhape.com`, `SESSION_DOMAIN=kantong-ajaib.ferdyhape.com`), HTTPS through Cloudflare (DNS managed by Cloudflare). Nginx serves the SPA build and forwards `/api` to Laravel.
- **Deploy:** GitHub Actions over SSH (originally planned to run automatically on merge to `main`; it is now started manually with `workflow_dispatch`, mode `auto`/`frontend`/`full`) (build the frontend, `composer install --no-dev`, `php artisan migrate --force`, cache config/route, reload PHP-FPM).
- **Backup:** daily `mysqldump` through cron, on the VPS only.
- **Email:** the same SMTP as dev, filled in the server's `.env` (`MAIL_*`).

Tasks (A = owner action in aaPanel/GitHub, C = I do in the repo):

- [ ] A: aaPanel, App Store: install Nginx, MySQL 8, PHP 8.3 (enable the `fileinfo` and `opcache` extensions, `redis` is optional; unblock the functions `proc_open`, `exec`, `putenv`, which are blocked by default).
- [ ] A: aaPanel, Website: create a site for the domain, root = Laravel's `public` folder, add the Laravel rewrite + `try_files` for the SPA; HTTPS through Cloudflare (SSL mode Full).
- [ ] A: aaPanel, Database: create the DB + user `kantong_ajaib`.
- [ ] A: create a dedicated SSH key for deploys; store `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KEY` in GitHub Secrets.
- [ ] A: fill in the production `.env` on the server (`APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, `DB_*`, `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`, `MAIL_*`), then `php artisan key:generate`.
- [ ] A: aaPanel, Cron: `php artisan schedule:run` every minute and a daily database backup (type Backup Database, keep 14 days).
- [ ] C: `deploy.yml` (GitHub Actions) + `deploy.sh` on the server: build the frontend, `composer install --no-dev`, `migrate --force`, cache config/route.
- [ ] C: a sample Nginx configuration for aaPanel + a guide for the A steps in `docs`.
- [ ] C: a backup restore guide.
- [x] C: PWA (manifest, icons, online-first service worker) #133. Test installing on a phone after the HTTPS deploy.
