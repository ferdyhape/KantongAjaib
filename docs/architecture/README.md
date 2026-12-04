# Architecture & Technical Design — Kantong Ajaib

> Part of the project documentation, see [docs/INDEX.md](../INDEX.md).

Technical reference, kept separate from the requirements in [docs/prd/](../prd/README.md) and the rules in [docs/spec/](../spec/specification.md).

## Documents

1. [00-tech-stack-adr.md](00-tech-stack-adr.md) — technology decision record.
2. [01-architecture-overview.md](01-architecture-overview.md) — components, structure, i18n, API errors, and RBAC.

Optional documents (data model, flow diagrams, design system) exist only when listed in [INDEX.md](../INDEX.md): [02-data-model.md](02-data-model.md), [03-flow-diagrams.md](03-flow-diagrams.md), [04-design-system.md](04-design-system.md).

## Status

- Stack and app shape confirmed by the owner on 2026-12-01: Laravel API, MySQL, React + TypeScript SPA + online-first PWA, one repo, one server (ADR-001).
- **Deferred:** backup strategy and detailed hosting. Library versions and test tooling are decided in [ADR-001](00-tech-stack-adr.md); the code structure inside `backend/` and `frontend/` is documented in [codebase-map.md](../development/codebase-map.md).

**Review boundary:** decisions that affect cost, vendors, or product direction need owner confirmation and must be recorded. Pure implementation details are a developer's call and are not reviewed one by one.

When a requirement change affects the architecture, update this folder in the same change.
