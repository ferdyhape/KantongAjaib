# Documentation Index — Kantong Ajaib

A single entry point to all project documentation (see [AGENTS.md](../AGENTS.md) for agent instructions).

> **Section rule:** a document or section that does not apply is marked `Not applicable — decided YYYY-MM-DD by <who>` and recorded in [revision-log.md](development/revision-log.md); never deleted silently.

**Language:** all current documentation is English. Historical items (the archive, the revision-log entries written so far, and `development/rombak-inggris/`) are Indonesian and kept as-is for history.

## Structure

```
docs/
├── spec/                source of truth for domain & business rules
├── prd/                 requirements per module
├── architecture/        technical decisions
├── development/         working process: roadmap, checklist, git workflow, logs
│   └── rombak-inggris/  project-history docs of the English/i18n overhaul (Indonesian)
└── archive/             historical Indonesian working notes (kept for history)
```

**Reading flow:** Specification (what & why) → PRD (module detail) → Architecture (how to build) → Development (how to work).

## Core documents

- Specification: [spec/specification.md](spec/specification.md); [spec/one-month-simulation.md](spec/one-month-simulation.md) (illustrative simulation to test the rules)
- PRD: [prd/README.md](prd/README.md), [prd/00-overview.md](prd/00-overview.md), [prd/99-open-questions-and-assumptions.md](prd/99-open-questions-and-assumptions.md)
  - [01-data-master.md](prd/01-data-master.md)
  - [02-pockets-and-log.md](prd/02-pockets-and-log.md)
  - [03-monthly-allotment-tokens.md](prd/03-monthly-allotment-tokens.md)
  - [04-recording-transactions.md](prd/04-recording-transactions.md)
  - [05-shortfall-and-loans.md](prd/05-shortfall-and-loans.md)
  - [06-leftover-pocket-and-savings.md](prd/06-leftover-pocket-and-savings.md)
  - [07-fixed-bills.md](prd/07-fixed-bills.md)
  - [08-period-close-and-history.md](prd/08-period-close-and-history.md)
  - [09-notifications.md](prd/09-notifications.md)
  - [10-accounts-and-settings.md](prd/10-accounts-and-settings.md)
  - [11-reports.md](prd/11-reports.md)
- Architecture: [architecture/README.md](architecture/README.md), [00-tech-stack-adr.md](architecture/00-tech-stack-adr.md), [01-architecture-overview.md](architecture/01-architecture-overview.md)
- Development: [roadmap.md](development/roadmap.md), [checklist.md](development/checklist.md), [git-workflow.md](development/git-workflow.md), [codebase-map.md](development/codebase-map.md), [revision-log.md](development/revision-log.md), [shortcut-checklist.md](development/shortcut-checklist.md)
- Project history (Indonesian): [development/rombak-inggris/](development/rombak-inggris/README.md) — plan, audit and decisions of the English + i18n overhaul

## Optional documents (only those chosen by the owner)

<!-- scaffold:optional-docs  (marker used by scaffold.sh; keep it, do not translate. Links for the chosen packages are added right below.) -->
- [architecture/04-design-system.md](architecture/04-design-system.md) — design system
- [architecture/03-flow-diagrams.md](architecture/03-flow-diagrams.md) — flow diagrams
- [architecture/02-data-model.md](architecture/02-data-model.md) — data model

## Archive (historical, Indonesian)

- [archive/catatan-diskusi.md](archive/catatan-diskusi.md) — brainstorming notes 2026-11-29 to 2026-12-01 that became the source of the [specification](spec/specification.md) (Decisions #1–#56). Kept as-is; the source of truth is now the specification.
- [archive/work-log.md](archive/work-log.md) — the historical work log from the Indonesian-language period of the project.

## Keeping Documentation in Sync

1. **One source of truth for each kind of information.** Do not duplicate the same information in two places.
2. **A change in requirements applies both ways:** update the PRD, the Decision History in the specification, and the affected architecture docs in the same change, then record it in the revision log.
3. **Do not assume when ambiguous:** ask first with a concrete example.
