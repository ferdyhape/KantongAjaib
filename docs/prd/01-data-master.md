# PRD: Master Data

**Status:** Draft (awaiting owner review) · **Source:** Specification sections 4, 5 · **Release:** 1 · See [00-overview.md](00-overview.md)

## 1. Summary

**Problem Statement:** Token values, categories, and need attributes must not be retyped every month, and must be changeable without corrupting history.
**Proposed Solution:** Master data for needs and categories that is the source of the monthly allotment, with deactivation (not deletion) so history stays intact.
**Success metrics trail:** no metrics are defined yet.

## 2. User Stories & Acceptance Criteria

**US1 — Managing needs**
As the money's owner, I want to record needs together with their token values, so the monthly allotment is just a matter of picking from a list.

- [ ] A need has **one** token value; different tiers are created as separate needs, e.g. "Budget Meals 15k" and "Regular Meals 25k" (resolved 2026-12-01, #30).
- [ ] Need fields: name, category, value per token, type (`fixed` or `flexible`), pay method (for the fixed type; `direct` or `token`), due date (for the fixed type), estimated amount (optional, for directly paid fixed bills), notification threshold (unit `token` or `amount` + value, optional), Shortfall Pocket flag, and convenience fields (note, icon or color, display order) (#38, #69).
- [ ] The fixed-type fields (pay method, due date, estimated amount) only appear, and are required according to the rules, when the fixed type is chosen.
- [ ] A need flagged as the Shortfall Pocket is treated like a regular need but marked specially (#5).

**US2 — Managing categories**
As the money's owner, I want categories with a default Transaction Type, so recording Income, Expense, and Transfer is consistent.

- [ ] Every category is tied to one default Transaction Type: Income, Expense, or Transfer (`income`, `expense`, `transfer`) (#11, #14).
- [ ] The **Other** category holds free text per entry and has no default Transaction Type, so the owner must choose one when using Other (#11).
- [ ] The **Opening Balance** category is of type Income and is excluded from total income (#67).
- [ ] Initial categories (seed): Salary (Income), Opening Balance (Income, excluded from income), Savings Deposit (Transfer), Other (no default), plus common Expense category examples: Food, Transport, Rent, Bills, Shopping, Entertainment, Health (resolved 2026-12-01, #77).
- [ ] The common examples may be changed or archived; the four rule categories may not be archived `(assumed, confirm)`. (The rule categories carry the system keys `salary`, `opening_balance`, `savings_deposit`, and `other`.)
- [ ] A new category can be created from Other text through the "Make category" shortcut in recording (module 04); it applies to later entries, and old entries do not change (#84).

**US3 — Deactivating, not deleting**
As the money's owner, I want to deactivate needs that are no longer used, so old history is not corrupted.

- [ ] Needs and categories cannot be deleted permanently; they can only be deactivated or archived (#52).
- [ ] Changing a token value or master attribute does not change an already approved allotment, because the allotment stores a copy (#52).
- [ ] An inactive need does not appear in the choices for a new allotment but still appears in history.

## 3. Functional Requirements

**Must (P0):** create, edit, and deactivate needs and categories; seed the initial categories plus the Other and Opening Balance categories; Shortfall Pocket flag.
**Should (P1):** display order and icon or color; due date and estimated amount (used by module 07, Release 2); notification threshold (used by module 09, Release 4).

## 4. Non-Functional Requirements

- Validate the token value (a positive number with two decimal digits, #91) on the server.
- All master data changes are recorded with the time of change `(assumed, confirm: recording of master data changes has not been discussed)`.

## 5. Dependencies

- Depends on: module 10 (accounts, all data is owned).
- Used by: modules 03 (allotment), 04 (transactions), 07 (fixed bills), 09 (threshold).

## 6. Open Questions

- There are no open questions about the initial categories (O17 answered, Decision #77).
- May a need that still has an allotment in the current period be archived? Proposal: yes, effective from the next allotment `(assumed, confirm)`.

## Assumptions and gaps

- Token values and amounts are stored with two decimal digits (#91).
