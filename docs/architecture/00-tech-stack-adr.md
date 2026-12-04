# ADR-001: Technology Decision — Kantong Ajaib

**Status:** Partially decided (deferred: detailed hosting, PDF library)  ·  **Date:** 2026-12-01  ·  **Decided by:** the owner

## Context

Kantong Ajaib handles money movements and history that must never be wrong. The owner builds it alone, assisted by Claude Code and Copilot. The owner is strong in Laravel, has not yet mastered the JavaScript family, and wants to learn React and TypeScript through this project (Decision #60). The owner asked for lightweight technology that is easy to set up, and for a smooth full SPA. MySQL is already installed on the owner's local machine and VPS.

Constraints from the owner (not choices):

- **Laravel** backend as an API, **MySQL** database, **React + TypeScript** front end as a full SPA and PWA, **online-first**.
- One repo (`backend/` and `frontend/`), one server.
- All business rules live on the server; the SPA only displays and sends the user's intent.
- Notifications through SMTP email and in the app; no push (Decisions #22, #64).
- A single account at first, with a design that is ready for multiple users (Decision #51).

## Decision

**Chosen option:** a Laravel application (API) + MySQL database, serving a React + TypeScript SPA delivered from the same server.

- Lightweight deployment: one server serves the SPA build and the API under `/api`.
- Pocket rules, the shortfall-coverage order, Close period, and month locking are applied only on the server, inside atomic database transactions.
- Online-first PWA: the SPA shell and read data are cached; recording needs a connection. Full offline work is outside the initial scope (Decision #58).
- The scheduler and email run on the server through Laravel (built-in scheduler and SMTP mail).

## Options Considered

All of these assessments are `[hunch]`, with no measurements.

- **Embedded file database vs. server database (MySQL).** An embedded file database is the easiest to deploy, but is less ready for concurrent writes (scheduler and web requests) and for multiple users. MySQL was chosen because it is already installed, familiar to the owner, has stricter data types, and is multiuser-ready.
- **How to serve the UI.** Blade + Alpine.js, Livewire, Inertia + React, and a full SPA. The owner found Inertia less smooth and wants a full SPA, so a React + TypeScript SPA was chosen.
- **Node + TypeScript backend vs. Laravel.** Node gives one language across the app, but the foundations (scheduler, email, migrations, login) would have to be assembled by hand, and the riskiest part (the money rules) would be written in a language the owner has not mastered. Laravel was chosen so that the learning concentrates in the UI, where mistakes are cheap.
- **Two separate repos and two deploys:** heavier with no benefit for a single user; not chosen.

## Libraries / Dependencies

Mandated or confirmed by the owner: Laravel, MySQL, React, TypeScript.

Confirmed (#94): Vite as the front-end build tool, a data-fetching library with client-side caching for optimistic updates, Laravel cookie-session authentication (Sanctum), and a PWA plugin for Vite.

Confirmed by the owner on 2026-12-01 (Decision #94): Laravel 13 on PHP 8.3, Composer 2.8, Node 22, MySQL 8.0; front end Vite + React 19 + TypeScript, TanStack Query, React Router, vite-plugin-pwa; Sanctum cookie-session authentication; test tools Pest (backend) and Vitest + React Testing Library (front end). Exact versions are recorded in composer.lock and package-lock.json.

Chart library for reports (module 11, Decisions #87, #91): Chart.js with react-chartjs-2 (installed in Release 3).

Internationalization (Indonesian and English): `react-i18next` on the front end and Laravel's built-in `lang/` files on the backend; see [01-architecture-overview.md](01-architecture-overview.md) section 8.

## Consequences & Action Items

- Two toolchains (PHP/Composer and JavaScript/npm). The build and test flow must be documented in [codebase-map.md](../development/codebase-map.md) once code exists.
- The API contract between the SPA and the server must be maintained; input is validated in two places (the SPA for convenience, the server for security).
- The scheduler must run as a service on the server and restart automatically if it dies.
- **Backup** (Decision #82): automatic daily backup on the server (on the VPS and off the VPS) plus a manual backup download button in the app; restoring must be tested before real data is used. Details (Decision #90): keep 30 days; the off-VPS copy goes to Google Drive or Dropbox (chosen in Phase 0); manual download as .sql.gz and a ZIP of CSVs per table; email the owner if the automatic backup fails.
- **Export** (Decision #83): log to CSV, period summary to CSV and to an easy-to-read form (PDF `(assumed, confirm)`). The PDF generator library is deferred until the export phase (Decision #94).
- Test tools: Pest (backend, `php artisan test`) and Vitest (front end, `npm test`) (Decision #94).
- SMTP credentials and other secrets are kept in the server configuration (environment), not in the repo and not in the database (Decision #24).
- Login with email and password; in-app registration with email OTP verification and recovery by email (Decision #76, amended by revision log #174); `account:create` remains as a fallback. The account-creation command must be documented in [codebase-map.md](../development/codebase-map.md) once code exists.
