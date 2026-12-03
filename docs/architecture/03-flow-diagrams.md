# Flow Diagrams — Kantong Ajaib

**Status:** Draft

> Optional document: only for flows that are complex or easy to misunderstand. Only flows confirmed by the owner are drawn.

## 1. Covering a Shortfall

```mermaid
flowchart TD
    A["Money needed: transaction shortfall or extra tokens"] --> B["Server builds a suggested split in this order: Shortfall Pocket, Leftover Pocket, Main Wallet, Savings Pocket; each pocket is used up first, the remainder goes to the next pocket"]
    B --> C{"Does the suggestion touch the Savings Pocket?"}
    C -- yes --> C1["Dialog adds: will borrow from savings, and the suggestion reduces the allotment of pockets that still have a balance"]
    C -- no --> D
    C1 --> D["Dialog shows the shortfall and the suggested split"]
    D --> E{"Does the user accept the suggestion or change the sources and amounts?"}
    E -- accept --> F["Transfer from the suggested sources, each part a log entry (flagged suggestion accepted; Leftover Pocket flagged covered; savings flagged negative loan, noting the pockets that still have a balance)"]
    E -- change --> G["Transfer from the self-selected sources, total exactly equal to the shortfall (flagged self-selected)"]
```

**Requirement source:** [Specification](../spec/specification.md) section 8, Decisions #18, #19, #3, #65, #68, #72, #92.
**Implementation note:** the dialog and the suggestion are computed on the server; the approved split runs in a single database transaction. If one pocket cannot cover the whole need, the need is **split**, and each part becomes its own log entry (Decision #65). "Enough" is read as "has a balance". The same dialog is used by diagram 5.

## 2. Creating and Changing the Monthly Allotment

```mermaid
flowchart TD
    A["Choose the draft source: blank, copy last month, template"] --> B["Build the draft: tokens per need and savings rows (can be saved and resumed)"]
    B --> C{"Is last month already closed?"}
    C -- no --> X["Cannot be approved: close last month first"]
    C -- yes --> D{"Is there an outstanding savings loan?"}
    D -- yes --> D1["Dialog: repay now or later (later is allowed)"]
    D -- no --> E
    D1 --> E{"Total allotment <= Main Wallet balance?"}
    E -- no --> X2["Cannot be approved: reduce the allotment"]
    E -- yes --> F["Approve: copy the values into allotment items, Transfer from the Main Wallet to each need's pocket and to the savings buckets (logged)"]
    F --> G["Mid-month: add tokens (Transfer from the Main Wallet) or reduce unused tokens (Transfer to the Main Wallet)"]
```

**Requirement source:** [Specification](../spec/specification.md) section 6, Decisions #16, #20, #31, #32, #34, #40.

## 3. Close Period

```mermaid
flowchart TD
    A["End-of-month reminder notification"] --> B["User opens Close period"]
    B --> C["Show the full summary, the accumulating Leftover Pocket suggestion (if above the threshold), and the warning about unpaid token-paid bills (pay first, or continue with the conversion)"]
    C --> D["User fills in how to split the remaining Main Wallet balance: carried over, Leftover Pocket, Savings Pocket"]
    D --> E{"Does the user approve?"}
    E -- no --> C
    E -- yes --> F["Leftover tokens to the Leftover Pocket, leftover Shortfall Pocket to the Leftover Pocket, Main Wallet split (all Transfers, logged)"]
    F --> G["Save the summary as a snapshot, lock the month"]
```

**Requirement source:** [Specification](../spec/specification.md) section 12, Decisions #34, #35, #37, #44, #54.

## 4. Loan from the Savings Pocket and Repayment

```mermaid
stateDiagram-v2
    [*] --> Outstanding: Transfer from a savings bucket (flagged negative)
    Outstanding --> Outstanding: Partial repayment (user input)
    Outstanding --> Repaid: Full repayment (user input)
    Outstanding --> Outstanding: Reminder at the start of the month and every 7 days (can be snoozed for 7 days)
    Repaid --> [*]
```

**Requirement source:** [Specification](../spec/specification.md) section 8, Decisions #19, #42, #45.
**Implementation note:** repayment is always manual and based on user input; the three patterns (before the allotment, after the allotment, in installments) are only choices for the user about when and how much.

## 5. Direct Expense That Exceeds the Main Wallet Balance

```mermaid
flowchart TD
    A["Record a direct expense (fixed bill or Other expense)"] --> B{"Is the Main Wallet balance enough?"}
    B -- yes --> B1["Expense from the Main Wallet (logged)"]
    B -- no --> C["The Main Wallet is used until empty, then the dialog shows the shortfall and the suggestion: Shortfall Pocket, Leftover Pocket, Savings Pocket (loan)"]
    C --> D{"Does the user accept the suggestion or change the sources and amounts?"}
    D -- accept --> E["Transfer from the suggested sources, then Expense (flagged suggestion accepted)"]
    D -- change --> F["Transfer from the self-selected sources, total exactly equal to the shortfall, then Expense (flagged self-selected)"]
```

**Requirement source:** [Specification](../spec/specification.md) section 8, Decision #68.
**Implementation note:** there is no rejection; a real payment can always be recorded. A per-transaction shortfall and extra tokens also use this dialog (Decision #92, diagram 1).

## 6. Bill Fund Reminder

```mermaid
flowchart TD
    A["Action that reduces the Main Wallet (Transfer, add allotment, Other expense, shortfall or extra tokens)"] --> B{"Main Wallet balance after the action < bill fund?"}
    B -- no --> Z["Run the action (logged)"]
    B -- yes --> C["Reminder: unpaid bills, size of the bill fund, balance after the action"]
    C --> D{"User chooses"}
    D -- continue --> E["Run the action, log flagged: continued after bill reminder"]
    D -- change --> F["Back to the action: choose another source or reduce the amount"]
```

**Requirement source:** [Specification](../spec/specification.md) section 11, Decision #69. Bill fund = the sum of the estimated amounts of this period's unpaid direct fixed bills. The money is not held back.
**Implementation note:** the check is done on the server (hard constraint 1 in AGENTS.md); a reminder for the same bill appears once per day (Decision #70); later actions on the same day run without a dialog and are still logged with a flag.

## Open Questions for the Flows

- **O7 (answered 2026-12-01):** split, using up each pocket first (Decision #65).
- **O10, O11, O13:** a direct expense when the Main Wallet is short, the Main Wallet being eaten by a shortfall before fixed bills fall due, and the suggestion before borrowing from savings. The affected flow (diagram 1) is updated once these are answered. See the [open questions](../prd/99-open-questions-and-assumptions.md).
