# AGENTS.md — Kantong Ajaib

Instructions for every AI coding agent working in this project. This file is the ONLY source of agent instructions; other agent files (`CLAUDE.md`, `.github/copilot-instructions.md`) only point here.

> **Section rule:** if a section or item does not apply to this project, write `Not applicable — decided YYYY-MM-DD by <who>` and record it in [revision-log.md](docs/development/revision-log.md). Never delete silently, never fill in with guesses.

## 1. Project Overview

Kantong Ajaib ("Magic Pockets") is a web app for recording personal income and expenses with a per-need token system, plus a history to learn money management from. It is built solo by the owner, assisted by Claude Code and Copilot. The app is implemented and deployed; the real status lives in the tracker in [checklist.md](docs/development/checklist.md).

**Stack**

- Backend: Laravel 13 (PHP 8.3+, API only) with Sanctum auth, MySQL in production and SQLite in-memory for tests; Pest for tests, Pint for code style.
- Frontend: React 19 + TypeScript SPA and online-first PWA, built with Vite; TanStack Query, react-router, Chart.js, i18next/react-i18next; Vitest for tests, oxlint for linting.
- One repo, one server. Background jobs run through the Laravel scheduler.

**Directory layout**

```
backend/    Laravel app: app/Http (controllers, middleware), app/Services (business rules), app/Models,
            app/Support/Errors (API error contract), database/migrations, lang/{en,id}, tests/{Feature,Unit}
frontend/   React SPA: src/api, src/app, src/components, src/features, src/i18n (+ locales/{en,id}.json), src/styles
deploy/     Deployment scripts and server notes
docs/       All documentation (see docs/INDEX.md)
dev.sh      Runs backend and frontend together on free ports (Git Bash/WSL)
```

**Commands** (the "gate" — all must pass before a change is considered done)

- Backend, from `backend/`: `vendor/bin/pint --test` (style), `php artisan test` (Pest).
- Frontend, from `frontend/`: `npm run lint` (oxlint), `npx tsc -b` (types), `npx vitest run` (tests), `npm run build` (typecheck + Vite build).
- Local run: `./dev.sh` from the repo root, or `php artisan serve --port=8000` in `backend/` and `npm run dev` in `frontend/`.

**Language and i18n**

- The app supports English and Indonesian (EN + ID). Documentation, code identifiers, comments, commit messages and every other committed artifact are in English.
- The maintainer may chat with agents in Indonesian; replies in chat may follow the user's language, but nothing written to the repo may be Indonesian-only (except the historical items in section 4, item 14).
- Every UI string goes through `t()` (i18next); never hard-code user-facing text. Locale keys must have parity between `id` and `en` (`frontend/src/i18n/locales/` and `backend/lang/`); both languages must be complete.
- The API error code is a stable contract kept in three places that must agree: the backend `lang/en/errors.php`, the backend `lang/id/errors.php`, and the frontend locale catalogs (`errors.<code>`). Tests enforce the match. Money amounts are sent raw and formatted by the receiving side.

**Access control (RBAC)**

- Permissions are checked on the server via the `permission:<name>` middleware (`EnsurePermission`); missing permission returns `403 auth.forbidden`. The UI may hide controls but is never the guard.
- Grant or revoke access only through the existing artisan commands and permission tables; do not hard-code roles or bypass the middleware.

**Data safety**

- Existing migration files are NEVER renamed or rewritten once applied; add a new migration instead.
- `pocket_logs` is append-only (also enforced by database triggers); correct with a reversing entry.
- No changes to production (server, database, deployment) without the owner's explicit go-ahead.

Secondary goal of the owner: learn React and TypeScript through this project. So work in small steps (read-only screens first, then simple forms, then data-changing actions), explain the code you write, and let the owner write some early components. The owner is strong in Laravel and new to the JavaScript family (Decision #60).

This overview is not updated automatically. Treat [checklist.md](docs/development/checklist.md) as the real status.

## 2. MUST Read Before Starting (in order)

1. [docs/INDEX.md](docs/INDEX.md) — map of all documentation.
2. [docs/development/checklist.md](docs/development/checklist.md) section 2 — status tracker.
3. [docs/development/roadmap.md](docs/development/roadmap.md) — the phase being worked on and its dependencies.
4. The relevant module PRD in [docs/prd/](docs/prd/) — ALL of it.
5. The relevant sections in [docs/architecture/](docs/architecture/).
6. [docs/development/codebase-map.md](docs/development/codebase-map.md) — if the task touches code.
7. [docs/development/revision-log.md](docs/development/revision-log.md) — latest entries.

**Documentation checkpoint:** every ~0.5–1 roadmap phase, and before the next slice, re-read items 2–5 and 7. If the implementation and the docs differ, stop and fix the direction of the docs before writing code.

**If any item is unread, DO NOT start writing code.**

## 3. Workflow

1. Pick a task from the roadmap in order; check its dependencies.
2. Mark the tracker "in progress" BEFORE writing code.
3. Follow [git-workflow.md](docs/development/git-workflow.md) for branches and commits.
4. Work through the module checklist in [checklist.md](docs/development/checklist.md) section 1 (only items the owner confirmed apply).
5. For ambiguous or conflicting requirements: **do not assume.** Ask using the format in section 5; record the answer in the revision log BEFORE writing code.
6. When tests exist, they must pass; when the checklist is complete, update the work log ([archive/work-log.md](docs/archive/work-log.md) is the historical Indonesian log; record new progress in the tracker and revision log); set the tracker to done.
7. Follow the handoff rules in [git-workflow.md](docs/development/git-workflow.md) if any; if it says Not applicable, nothing is handed off.

## 4. Hard Constraints (non-negotiable)

Only constraints stated or confirmed by the owner, each with its source.

1. **All business rules live on the server.** The SPA only displays and sends user intent; never make the SPA the only guard of pocket rules. (ADR-001; Decision #59)
2. **The money-movement log is append-only.** Never edit or delete entries; correct with a reversing entry that references the original. (Decision #52)
3. **Every money movement between pockets is recorded in the log**, including system-triggered ones; no silent movements. (Decision #8)
4. **A movement between pockets happens in one atomic database transaction.** (ADR-001)
5. **Monthly allotments and the Close Month summary store copies of values**; changes to master data must never alter existing history. (Decision #52, #44)
6. **Needs, pockets and denominations are never permanently deleted**, only deactivated or archived. (Decision #52)
7. **A closed month is locked.** Late transactions are recorded in the current month with their original date and a "late" flag. (Decision #54)
8. **Savings loan repayment, Close Month, and splitting the Main Wallet leftover happen only on user input**, never automatically. (Decision #19, #34, #35)
9. **Never put secrets in the repo** (SMTP credentials, `.env`). Secrets live only in server configuration. (Decision #22, ADR-001)
10. **Never force content into a page or card until it is cramped.** A parent page shows a simple summary with only the most important things; if there is more, make a detail page and show everything there. (Decision #137)
11. **Language of artifacts (replaces former rule G27).** All documentation and code identifiers are English. Never commit Indonesian-only text; user-facing text goes through i18n.
12. **UI language (replaces former rule O5, "Indonesian interface").** The app supports English and Indonesian; every UI string goes through `t()` and both languages must be complete with matching keys. No generic placeholder vocabulary in either language: use the product terms (pocket, token, allotment, and their Indonesian equivalents from the glossary).
13. **Agent replies.** The maintainer may chat in Indonesian and agents may answer in the language the maintainer uses, but everything committed (docs, code, comments, commit messages, PR text) is English.
14. **The revision log stays append-only.** Existing entries are historical and written in Indonesian; do not rewrite or translate them. New entries are written in English from now on. The same holds for the archived working notes in `docs/archive/` and the project-history docs in `docs/development/rombak-inggris/`.

## 5. When to Ask and When You May Decide

- **You may decide yourself:** naming, internal structure within one area, choosing between two equally valid technical approaches, small refactors with no behavior change.
- **You MUST ask first:** ambiguous business requirements, changes that deviate from the documented data model or structure, new dependencies with cost or vendor impact, anything that changes behavior documented in a PRD or the specification, conflicts between two documents.

### Clarifying question format

Separate what is written from what you infer. Every question contains: the **source context** (what is already written), **what is unclear** and why it matters, a **concrete example** with real numbers, **options and their impact** (a recommendation is allowed), and **one direct question**. After it is answered: summarize once, record it in the revision log and the source document, and only then change behavior. **This also applies to interactive forms/choices (ask_user):** option fields must not be just short titles. The question message must be complete on its own (context, real-number example, impact of each option), because the owner does not read the docs while answering (Decision #105).

## 6. Quick Reference

| Need to know… | Open |
| --- | --- |
| Requirements of a module | `docs/prd/<NN>-<module>.md` |
| Order & dependencies | `docs/development/roadmap.md` |
| Definition of done / status | `docs/development/checklist.md` |
| Branch / commit / review rules | `docs/development/git-workflow.md` |
| Latest progress | tracker in `docs/development/checklist.md` + `docs/development/revision-log.md` |
| Decisions before coding | `docs/spec/` Decision History |
| Decisions made while coding | `docs/development/revision-log.md` |
| Optional docs (data model, flows, design system) | listed in `docs/INDEX.md` |
| UI/UX rules (REQUIRED for every visual change) | `docs/architecture/04-design-system.md` section 7 |
