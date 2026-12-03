# One-Month Simulation — Kantong Ajaib

**Status:** Draft · **Related:** [Specification](specification.md), [flow diagrams](../architecture/03-flow-diagrams.md), [open questions](../prd/99-open-questions-and-assumptions.md)

> **ALL FIGURES HERE ARE ILLUSTRATIVE**, made by the AI assistant at the owner's choice ("illustrative figures"). They are not real data and not app defaults. Purpose: to test whether the rules in the specification fit together, and to find gaps. Computed with a temporary script not kept in the repo; consistency check: total money always equals opening balance + Income − Expense.

## 1. Simulation Assumptions

- The first month of using the app. **The opening balance of the Savings Pocket, bucket "Emergency Fund", is 500,000.** Per Decision #67, this is recorded as Income in the Opening Balance category into the Main Wallet and then moved to Emergency Fund; the simulation shows it directly as an opening balance for brevity, and treats it as not income. The Main Wallet and the other pockets start at 0.
- Salary 3,000,000 arrives on day 1; the allotment is approved on day 1 (from blank).
- Needs: Food 30 tokens @ 20,000; Transport 20 tokens @ 15,000; Coffee 10 tokens @ 10,000; Shortfall Pocket 50,000. Total allotment 1,050,000.
- Fixed bills paid directly from the Main Wallet: Rent 1,200,000 (day 5), Electricity 250,000 (day 20).
- Shortfall coverage is **split** across several pockets when one pocket is not enough (Decision #65, confirmed by the owner 2026-12-01 after the simulation).

## 2. Timeline

| Day | Event | Effect |
| --- | --- | --- |
| 1 | Salary arrives; allotment approved | Main Wallet 3,000,000 → 1,950,000; Food pocket 600,000, Transport 300,000, Coffee 100,000, Shortfall 50,000 |
| 2 | Food 1 token, paid 17,000 | **Change 3,000** to the Leftover Pocket |
| 3 | Food 2 tokens (value 40,000), paid 45,000 | **Shortfall 5,000** from the Shortfall Pocket (45,000 left) |
| 4 | Transport 1 token, paid 15,000 | exact, no difference |
| 5 | Pay Rent 1,200,000 directly | Expense from the Main Wallet → 750,000 |
| 6–15 | Coffee 10 tokens @ 12,000; days 8–12 Food 5 tokens @ 24,000 | Shortfall 2,000 × 10 + 4,000 × 5 = 40,000; Shortfall Pocket has 5,000 left |
| 13 | Motorbike service 400,000 (Other, Expense) | Main Wallet → 350,000 |
| 16 | Food @ 26,000 (shortfall 6,000) | 5,000 Shortfall Pocket + **1,000 Leftover Pocket (cover)**; Shortfall Pocket depleted |
| 17 | Food @ 26,000 (shortfall 6,000) | 2,000 Leftover Pocket + 4,000 Main Wallet; Leftover Pocket depleted |
| 18–21 | Food 4 tokens @ 26,000 | shortfall 6,000 × 4 from the Main Wallet |
| 20 | Pay Electricity 250,000 directly | Main Wallet → 72,000 |
| 22 | Gift 72,000 (Other, Expense) | Main Wallet → 0 |
| 23 | Food 1 token, paid 15,000 | **Change 5,000** to the Leftover Pocket |
| 24–30 | Food 12 tokens @ 22,000 | shortfall 24,000: 5,000 Leftover Pocket, 19,000 **loan from the Savings Pocket** |
| 24–30 | Transport 19 tokens @ 16,000 | shortfall 19,000 entirely a **loan from the Savings Pocket** |
| 30 | Transport token no. 21 (the allotment of 20 is used up) | **Extra token outside the allotment**: 15,000 taken from the Savings Pocket (loan), used, paid 15,000 |
| 31 | Period Close | see section 4 |

Example log excerpt (entry shape per Decisions #8 and #52; the period and reference columns are not shown):

| Day | Type | Source | Destination | Amount | Reason |
| --- | --- | --- | --- | --- | --- |
| 1 | Transfer | Main Wallet | Token:Food | 600,000 | Allotment of 30 Food tokens @ 20,000 |
| 2 | Expense | Token:Food | — | 17,000 | Use 1 Food token, paid 17,000 |
| 2 | Transfer | Token:Food | Leftover Pocket | 3,000 | Food change |
| 16 | Expense | Shortfall Pocket | — | 5,000 | Food shortfall |
| 16 | Expense | Leftover Pocket | — | 1,000 | Food shortfall [Leftover Pocket cover] |
| 25 | Expense | Savings:Emergency Fund | — | 3,000 | Food shortfall [loan from savings, negative] |
| 30 | Transfer | Savings:Emergency Fund | Token:Transport | 15,000 | Extra token Transport ×1 (not from allotment) [loan, negative] |

## 3. Balances Before Period Close (day 31)

| Pocket | Balance |
| --- | --- |
| Main Wallet | 0 |
| Leftover Pocket | 0 |
| Shortfall Pocket | 0 |
| Savings Pocket (Emergency Fund) | 447,000 |
| Food pocket (3 tokens left) | 60,000 |
| Transport pocket | 0 |
| Coffee pocket | 0 |
| **Unpaid loan from the Savings Pocket** | **53,000** |

Check: total money 507,000 = 500,000 opening balance + 3,000,000 Income − 2,993,000 Expense. ✔

## 4. Period Close and Summary (per Decision #44)

Movements on approval: leftover 3 Food tokens × 20,000 = **60,000 → Leftover Pocket**; Shortfall Pocket leftover 0; Main Wallet leftover 0 (nothing to split). The loan of 53,000 carries over.

Balances after Period Close: Leftover Pocket 60,000, Savings Pocket 447,000, loan 53,000 carried over, other pockets 0.

| Summary item | Simulated value |
| --- | --- |
| Total income | 3,000,000 |
| Total spending (Expense) | 2,993,000 |
| Tokens used / allotment | Food 27/30, Transport 21/20 (1 extra), Coffee 10/10 |
| Leftover tokens | Food 3 tokens (60,000) |
| Total change | 8,000 |
| Total shortfall | 124,000 (Food 85,000, Coffee 20,000, Transport 19,000) |
| Shortfall Pocket usage | 50,000 of 50,000 (depleted on day 16) |
| Shortfall covered from other pockets | Leftover Pocket 8,000, Main Wallet 28,000, Savings Pocket 38,000 |
| Extra tokens outside the allotment | 1 (Transport, 15,000 from the Savings Pocket) |
| Unpaid loan from savings | 53,000 (38,000 shortfall + 15,000 extra token) |
| Spending per category | Food 617,000, Coffee 120,000, Transport 334,000, Rent 1,200,000, Electricity 250,000, Motorbike service 400,000, Gift 72,000 |
| Comparison with last month | none (first month) |

An example of a lesson that can be read from this summary: Food 27 tokens should have been 540,000, but actual spending was 617,000, so this month was **over budget by 77,000 (shortfall 85,000 minus change 8,000)**. A Shortfall Pocket of 50,000 is clearly too small for this pattern.

Next month (example flow): the salary arrives, and the loan dialog appears when creating the allotment ("there is still a loan of 53,000 to savings, repay now or later?"). If the owner chooses now, they record a Transfer of 53,000 from the Main Wallet to the Savings Pocket, and the loan is repaid.

## 5. Findings

**Rules proven consistent:** the shortfall coverage order runs all the way to the savings loan; total money matches at every stage; change and shortfall enter the log with clear reasons; extra tokens and covers can be told apart in the log; the Period Close summary can be computed entirely from the log.

**Gaps found** (added to [open questions](../prd/99-open-questions-and-assumptions.md) as O7–O14):

1. **O7, is shortfall coverage split? (answered: split, Decision #65).** On days 16, 17, and 25 the shortfall had to be split across two pockets. The specification did not mention this when the simulation was made; now it does.
2. **O8, moving the Main Wallet directly to the Savings Pocket (answered: two paths at once, Decision #66).** When the simulation was made, saving from salary or free balance mid-month was not covered; there was only from the Leftover Pocket (#10) and at Period Close (#35).
3. **O9, opening balance (answered: Income in the Opening Balance category into the Main Wallet, Decision #67).** When the simulation was made, there was no rule for money that existed before using the app (e.g. savings of 500,000).
4. **O10, direct expense when the Main Wallet is short (answered: a dialog with a suggested order, Decision #68).** When the simulation was made, there was no rule if the Main Wallet was short for rent, electricity, or Other (Expense); the simulation script even stopped with an error in this case.
5. **O11, the Main Wallet eaten by shortfalls although there are fixed bills not yet due (answered: bill fund reminder, Decision #69).** On days 17–21 shortfalls drained the Main Wallet; had the shortfall been larger, the day-20 electricity might not have been payable. When the simulation was made, Decision #27 only said directly paid fixed bills must be "taken into account", with no mechanism.
6. **O12, definition of the period and salary before Period Close (answered: the user sets the period start date, salary before Period Close is excluded, Decision #71).** When the simulation was made, it was unclear whether a "month" was a calendar month or a pay cycle, and the Main Wallet leftover at Period Close could end up counting the new salary.
7. **O13, borrowing from savings while other token pockets still have leftovers (answered: a dialog before borrowing with a suggestion to reduce the allotment, Decision #72).** The loan of 53,000 happened while the Food pocket still held 60,000 for 3 tokens. Decision #32 allows reducing the allotment so the money returns to the Main Wallet, but when the simulation was made the app did not suggest it before borrowing.
8. **O14, savings balance display when there is a loan (answered: three figures side by side, Decision #73).** The simulation shows the balance 447,000 and the loan 53,000 as separate notes; the screen now shows Expected 500,000 · Loan −53,000 · Available 447,000.

**Observation without a gap (worth knowing):** the Leftover Pocket never becomes a clean "thrift result" this month. The change (8,000) is entirely absorbed covering the shortfall (8,000), and its only content at Period Close comes from leftover tokens. This follows Decision #18, but is worth the owner's attention.
