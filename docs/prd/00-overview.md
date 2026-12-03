# PRD: Kantong Ajaib — Overview

**Status:** Draft · **Source:** [Specification](../spec/specification.md) · **Reviewer (if any):** the owner themself (no outside party)
**Release scope (if any):** phased, four releases (core money; fixed bills and Period Close; reports; notifications), confirmed by the owner 2026-12-01. See [README](README.md) and Decision #75.

> Sections that do not apply are marked `Not applicable — decided YYYY-MM-DD by <who>`. Do not fill them in from guesswork.

## 1. Summary

**Problem Statement:** The owner wants to control monthly spending from a single salary and learn from the history of how they manage it, but has no way of recording that limits spending per need and keeps a complete trail of every money movement (confirmed by the owner, #93).

**Proposed Solution:** A web app (SPA + PWA) that splits the salary into fixed-value tokens per need, records the difference as change or shortfall, moves money between pockets with an immutable log, and closes each month with a saved summary. See [Specification](../spec/specification.md) section 1.

**Success Metrics:** not yet defined. The core function stated by the owner: the app is used to review history and learn from how one manages one's own money (Decision #52). There is no baseline (not baselined).

**Shipped since this draft (factual note):** the app is available in English and Indonesian (per-account language), accounts have a role (`user` or `admin`) with permissions, API errors use a uniform response shape with error codes, and there are system pages (not found, no access, server error, offline). See [10-accounts-and-settings.md](10-accounts-and-settings.md).

## 2. Context & Background

- **Source of requirements:** a brainstorming discussion between the owner and an AI assistant from 2026-11-29 to 2026-12-01, recorded in the [discussion notes](../archive/catatan-diskusi.md).
- **Secondary goal:** the owner wants to learn React and TypeScript through this project (Decision #60).
- Reasons for timing and strategic fit: not stated by the owner.

## 3. Actors

One type of user: the money's owner (Decision #51). A single account at the start; the design is ready to extend to multiple users.

## 4. Scope

**In scope (module list confirmed by the owner, see [README](README.md)):** master data for needs and categories; pockets and the money-movement log; monthly allotment tokens; transaction recording (token, change, shortfall, extra token, Other); shortfall coverage and loans from savings; the Leftover Pocket and the Savings Pocket; fixed bills; Period Close and history; notifications (in-app and email) and their settings; accounts and settings (login, period start date, email, configuration).

**Out of scope (as already stated):**
- Push notifications to the device (Decision #64).
- Full offline operation; the initial stage is online-first (Decision #58).
- Active multi-user use; only prepared for in the data design (Decision #51).

**Reports:** module 11 is built in Release 3 with a first version covering per-need trends, variance patterns, and balance development (Decisions #86, #89); chart library Chart.js with react-chartjs-2 (#91).

**Not yet decided:** there are no open questions. See [open questions](99-open-questions-and-assumptions.md).

## 5. Environment Assumptions

- Platform: a responsive web app that is comfortable to open from a phone and can be installed on the phone's home screen (PWA) (Decision #51).
- Connectivity: online-first; data is read from cache when the connection is poor, recording requires a connection (Decision #58).
- Specific devices and operating systems: not stated by the owner.
