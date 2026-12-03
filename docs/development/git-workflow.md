# Version Control — Kantong Ajaib

**Status:** Active · **Related:** [roadmap.md](roadmap.md), [checklist.md](checklist.md), [revision-log.md](revision-log.md)

> Only what the owner has stated. Anything that does not apply is `Not applicable — decided YYYY-MM-DD by <who>` and is recorded once in the revision log.

## 1. Repository and History

- The remote is GitHub `Kantong-Ajaib`, owned by the repository owner, as `origin` (`https://github.com/<owner>/Kantong-Ajaib.git`). The first push (`main` and `develop`) was made on 2026-12-01 at the owner's request.
- Branch strategy (Decision #62): `main` + `develop` + feature branches cut from `develop`.
  - `main` is for releases and is what gets deployed (the Deploy workflow in GitHub Actions is started manually).
  - `develop` collects the work.
  - Every task is done on its own branch cut from `develop` and merged back into `develop` with `--no-ff`, so each task stays visible as one merge commit in the history.
- Branch naming: a type prefix and a short topic, for example `feature/fase-8-laporan`, `refactor/directory-structure`, `feat/rbac-isolation`, `docs/english-docs`, `test/safety-net-baseline`, `chore/lint-baseline`. The older `feature/fase-N-*` branches are phase branches from before the English overhaul.
- The GitHub default branch follows the first branch pushed (`main`); choosing `develop` as the default is a GitHub setting and has not been decided by the owner.

## 2. Commit Messages

Format: `type: short imperative summary`, optionally followed by a reference in parentheses (for example `(R11)` for an overhaul step or `(#175)` for a revision-log decision).

- Common types: `feat`, `fix`, `refactor`, `docs`, `test`, `style`, `chore`.
- Every commit made by an AI agent ends with this trailer, after a blank line:

  ```
  Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>
  ```

- Merge commits are titled `Merge <step or topic>` (for example `Merge R11 RBAC and isolation`) and carry the same trailer.
- Documentation of a step's start is committed first (`docs: log R11 start`), then the work itself, then the merge.

## 3. Review, Integration, and Agent Handoff

- The owner works, decides, and reviews alone; there are no outside parties.
- Flow: the branch is merged by the owner locally into `develop` with `--no-ff`; there are no pull requests.
- Agent handoff: an agent prepares the changes on a feature branch; it does not push, merge, or switch branches unless the owner asks. The owner (or an agent explicitly asked to) performs the `--no-ff` merge into `develop`.
- Before handing off, the tests pass (`php artisan test`, `npm test`) and the documents are updated in the same change (see [checklist.md](checklist.md) section 1).
