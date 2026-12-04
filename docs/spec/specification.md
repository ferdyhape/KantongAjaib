# Kantong Ajaib Specification

_The basis for the PRD; a clean version distilled from the [initial discussion notes](../archive/catatan-diskusi.md) (sessions 2026-11-29 to 2026-12-01) and the owner's answers at kickoff._

> Part of the project documentation, see [docs/INDEX.md](../INDEX.md).
> Sections that no longer apply are written as `Not applicable — decided YYYY-MM-DD by <who>` and recorded in the revision log. Example figures (e.g. 20k) are illustrations only, not default values.

## 1. System Summary

Kantong Ajaib is a web app for recording personal income and expenses using a per-need token system, complete with a history to learn from when managing money. Salary lands in one Main Wallet, then each month it is divided into fixed-value tokens per need (e.g. 1 Food token = 20k). Every expense uses a token, and the difference between the token's value and the money that actually leaves is recorded as change or shortfall.

Core principles:

- **History is the core function.** Completeness and reliability of the history matter more than any other convenience; when two designs compete, choose the one that keeps the history intact and traceable (Decision #52).
- **No fund movement happens silently.** Every movement between pockets is recorded in the log with source, destination, amount, and reason (Decision #8).
- **Changes are made by the user and are visible.** Loan repayment, Period Close, and moving leftovers are always the result of a user decision, not a hidden automatic process (Decisions #19, #34).
- **Money that moves does not change the total.** Only the Transaction Types Income and Expense change the total (Decision #14).

## 2. Actors & Access

One type of user: the money's owner. **No roles at the start** (Decision #51).

- One account at the initial stage.
- The design must allow expansion to multi-user: every record has an owner from the start (Decision #51).
- No outside party (client or reviewer) reads or approves anything (Decision #61).
- **Login with email and password.** Registration is available in the app and requires email verification with a 6-digit OTP code; a forgotten password is recovered by email (originally Decision #76: no registration page and recovery via a server command; changed in revision log #174).
- _Shipped since:_ accounts now carry a role, `user` or `admin` (permissions in `backend/config/permissions.php`); see [PRD 10](../prd/10-accounts-and-settings.md).

## 3. Pockets and the Flow of Money

- Money is held in pockets. Total money = the sum of all pockets.
- Pocket kinds:
  - **Main Wallet**: holds salary before it is divided (Decision #15).
  - **Token Pocket**: one per need (Decision #17).
  - **Shortfall Pocket**: the allotment prepared to cover overpayment and missing tokens. Treated like an ordinary need in the master data with a special type marker (Decisions #2, #5, #18).
  - **Leftover Pocket**: holds savings from thrift; carries over and accumulates across months (Decisions #1, #9).
  - **Savings Pocket**: tracked by the app, may be split into buckets (Decisions #12, #13).
- Salary (Income) lands in the Main Wallet. From there the user creates the token allotment and fills the Shortfall Pocket (Decisions #15, #16).
- There are three sources for the Leftover Pocket: change per transaction, leftover tokens at the end of the month, and the leftover Shortfall Pocket at the end of the month (Decisions #1, #6, #7).

## 4. Transaction Types and Categories

Every money record has two layers (Decisions #11, #14):

- **Transaction Type** (first layer), seen from the total money:
  - **Income**: money increases from outside (e.g. Salary).
  - **Expense**: money actually leaves the total (e.g. Buy, Rent).
  - **Transfer**: money only moves between pockets; the total does not change.
- **Category** (second layer), each category is tied to one default Transaction Type (e.g. Buy = Expense, Salary = Income, Rent = Expense).
- The **Other** category holds free text for unexpected events. Because it has no default Transaction Type, the user must choose Income, Expense, or Transfer when using it.
  - **Input suggestions and shortcut** (Decision #84): when filling in Other text, the app suggests Other texts the owner has used before so wording stays consistent. There is a **"Make category"** shortcut that creates a new category from that text for later entries. Old entries are **not changed** and remain recorded as Other, because the log is append-only (#52).
- Saving from the Leftover Pocket to the Savings Pocket is a **Transfer**, not Income (a correction to Decision #11).
- Non-salary income may be recorded through Other or another Income category.
- **Opening balance** (money that existed before using the app) is recorded as **Income** with the **Opening Balance** category landing in the **Main Wallet**; this category is **not counted as income** in the monthly summary. The owner then divides the money through the normal paths: savings and token rows in the allotment draft, or a Transfer to a savings bucket (Decision #67).
  - Example: an opening balance of 10,000,000 enters the Main Wallet; it is then divided into 5,000,000 to a savings bucket, 2,000,000 to the Emergency Fund bucket, and 3,000,000 for tokens in the allotment draft along with their pockets. The division totals exactly 10,000,000 and every movement is recorded in the log.
- **Seed categories** (Decision #77):
  - Categories required by the rules: **Salary** (Income), **Opening Balance** (Income, excluded from total income), **Savings Deposit** (Transfer), and **Other** (no default Transaction Type). These four may not be archived `(assumed, confirm)` because the rules depend on them. System keys: `salary`, `opening_balance`, `savings_deposit`, `other`.
  - Common ready-to-use examples as Expense categories: **Food, Transport, Rent, Bills, Shopping, Entertainment, Health**. The owner may change or archive them, and create their own.
- **Recording salary** (Decision #85): salary is recorded **manually** as Income in the Salary category with the actual date and amount; bonuses and other income are recorded as Income in another category or Other. The owner may store the **payday and expected salary amount** in settings; on that date a **reminder** "Has your salary arrived?" appears with a quick "Record salary" button that opens a form containing the expected amount, which can be changed. Recording remains manual; there is no automatic recording. The reminder uses notifications (Release 4).

## 5. Needs and Tokens

- A **need** is master data (Decisions #4, #38): name, category, value per token, type (fixed or flexible), pay method (for the fixed type), due date (for the fixed type), expected amount (optional, for direct fixed costs), notification threshold (unit + value, optional), a special marker for the Shortfall Pocket, plus convenience fields (note, icon or color, display order).
- **One need has one token value.** Different value tiers are created as separate needs (e.g. Budget Food 15k and Normal Food 25k) (Decision #30).
- Each need has its own pocket, allotment, and notification threshold.
- Needs, pockets, and buckets are not permanently deleted; they are only deactivated or archived (Decision #52).

## 6. Monthly Allotment Tokens

- The allotment is created from a **draft** that can be saved and continued before it is approved (Decisions #31, #40).
- Draft sources: **from blank**, **copy last month**, or **template**. When both last month and a template exist, copy last month is the primary choice (Decision #31).
- The user can save any allotment as a template.
- A draft may contain **savings rows** (Savings Pocket bucket and amount) in addition to the need tokens; these rows take part in the check of the total allotment against the Main Wallet balance (Decision #66).
- When the draft is approved, money equal to number of tokens × token value moves from the Main Wallet to each need's pocket (Transfer). The total of token allotment + Shortfall Pocket may not exceed the Main Wallet balance at that moment (Decisions #16, #5).
- The allotment stores a **copy** of the name, category, and token value at approval time; later changes to master data do not change an approved allotment (Decision #52).
- A new month's allotment **cannot be created before the previous month is closed** (Decision #34).
- When creating the allotment, if there is an unpaid loan from the Savings Pocket, the app shows a dialog "repay now or later?"; the user is free to choose "later" (Decision #20).
- **Changing the allotment mid-month** (Decision #32):
  - New tokens or needs may be added; the money moves from the Main Wallet.
  - Unused tokens may be reduced; the money returns to the **Main Wallet** (not the Leftover Pocket). The allotment may not drop below the number of tokens already used.
  - Example: 30 tokens, 12 used, at most 18 can be reduced.

## 7. Token Use, Change, and Shortfall

- Recording an expense = using a token from the need's pocket and entering the actual money that left.
- **Change**: actual money < token value. The difference goes to the Leftover Pocket (Transfer). Example: token 20k, paid 17k, change 3k.
- **Shortfall**: actual money > token value. The difference is taken from the Shortfall Pocket. Example: token 20k, paid 24k, shortfall 4k (Decisions #1, #2).
- A need pocket's balance is always = remaining tokens × token value; the payment difference is not taken from that pocket (Decision #32).
- Unused tokens **accumulate** during the running month; any number may be used on the same day, with no daily limit (Decisions #6, #39).
- When **tokens run out** before the end of the month: the purchase is recorded as an **extra token outside the allotment** for the same need, worth the same as that need's token, marked "not from allotment" in the log. The money is taken in the order in section 8 (Decision #33).

## 8. Covering Shortfalls and Loans from Savings

A single order for covering a money shortfall, applying to per-transaction shortfall and extra tokens (Decisions #18, #19):

1. **Shortfall Pocket**
2. **Leftover Pocket** (only when the Shortfall Pocket is already zero; this cover is marked in the log so it is visible that that month's shortfall exceeded the plan) (Decision #3)
3. **Main Wallet** (only when the Leftover Pocket is also empty)
4. **Savings Pocket** as a **loan recorded as negative** (only when all three are empty)

When one pocket is not enough for the whole shortfall, the shortfall is **split**: that pocket is used up first, then the rest is taken from the next pocket in the order, and each part is recorded as its own log entry (Decision #65). Example: shortfall 6,000, Shortfall Pocket has only 5,000 left, Leftover Pocket 3,000: 5,000 from the Shortfall Pocket, 1,000 from the Leftover Pocket (cover).

**Direct expense exceeding the Main Wallet balance** (a directly paid fixed cost, or Other Expense), Decision #68:

- The app shows a **dialog** with the shortfall and a **suggested order** matching the order above, minus the Main Wallet already used up: Shortfall Pocket, Leftover Pocket, then the Savings Pocket as a loan. The suggestion is pre-filled in the dialog and split according to the rules above.
- The user may **accept the suggestion** with one tap, or **change the sources and the amount from each source** (any combination); the total must match the shortfall exactly.
- A real payment can always be recorded; there is no rejection.
- Each part is recorded in the log with its reason (fixed cost or Other) and a flag **suggestion accepted** or **self-selected**; sources from the Savings Pocket still have loan status (#19).
- The automatic rule for the covering order for **per-transaction shortfall and extra tokens now always uses a dialog** (Decision #92), just like the Savings Pocket step (Decision #72).

Rules for loans from the Savings Pocket (Decisions #19, #42):

- The user chooses which savings bucket to take from. When the Savings Pocket is empty, the balance may go negative with a clear marker on screen and in the log.
- The withdrawal is a Transfer flagged as negative or a debt to savings, not an ordinary withdrawal.
- **Bucket suggestion** in the loan dialog (Decision #78): the initial suggestion is the **default loan bucket** marked by the owner in settings; if none is marked, the initial suggestion is the **bucket with the largest available balance**. This is **only a suggestion**: the owner is free to choose another bucket, and may split the loan across several buckets `(assumed, confirm: splitting across several buckets follows the pattern of dialog #68)`.
- **Repayment is user-input based, not automatic**: the user records a Transfer from the Main Wallet to the Savings Pocket and decides the timing and amount. Three patterns are allowed: before the token allotment, after the token allotment, or in installments.
- Each repayment reduces the negative balance; it can be partially or fully repaid.
- An unpaid loan carries over between months until repaid.
- **Dialog before borrowing** (Decision #72): whenever the covering order is about to touch the Savings Pocket, including for per-transaction shortfall and extra tokens, a dialog appears first. The dialog states the loan amount and **suggests reducing the allotment** of need pockets that still have leftovers (e.g. "Food pocket still has 3 tokens left, 60,000"), with a quick button to reduce the allotment (money returns to the Main Wallet, #32), or to continue borrowing. A loan is always a conscious decision.
- A loan that is continued is recorded together with a **note on the other pockets that still had leftovers at that time**, and that note appears in the Period Close summary as learning material.
- Reminders: a dialog when creating the allotment (section 6) and notifications at the start of each month and every 7 days while unpaid, with a 7-day snooze option (Decision #45).

## 9. Leftover Pocket

- Carries over and accumulates between months (Decision #9).
- Ways to use its contents (Decisions #10, #36):
  - Withdraw to buy something: **Expense**.
  - Withdraw to save: **Transfer** to the Savings Pocket.
  - Withdraw for something else through Other.
  - **Transfer** to the Main Wallet.
- Suggestion when it piles up (Decisions #37, #50): when the balance passes a **fixed amount threshold entered by the user**, there is a one-time notification when the threshold is crossed, then the suggestion appears again at every Period Close while it is still above the threshold. If the threshold has not been entered, the suggestion is inactive.

## 10. Savings Pocket

- May be split into buckets; the user names the buckets as needed (per goal, per account, etc.) (Decision #13).
- A bucket may have an optional target amount and progress, and may be moved between buckets (Transfer, recorded in the log) (Decision #41).
- Buckets carry over between months.
- **Display when there is a loan** (Decision #73): buckets and the Savings Pocket show **three figures side by side**: **Expected** (balance without the loan), **Loan** (with a clear minus sign), and **Available** (money that actually exists). Example: Expected 500,000 · Loan −53,000 · Available 447,000. On a narrow screen they may be condensed into one line, without dropping any of the figures.
- **Saving from the Main Wallet** has two paths, which may be used together (Decision #66):
  - **Part of the monthly allotment:** the allotment draft may contain savings rows (bucket and amount); when approved, the money moves from the Main Wallet to that bucket (Transfer).
  - **Any time mid-month:** a Transfer from the Main Wallet to a savings bucket (Savings Deposit category) as long as the Main Wallet balance is enough.
  - Both are recorded in the log. The other existing paths still apply: from the Leftover Pocket (#10) and at Period Close (#35).

## 11. Fixed Costs

- Needs of the **fixed** type (rent, electricity, installments) have two pay methods, chosen per need (Decision #27):
  - **Directly from the Main Wallet** as an Expense, without a token, paid on the due date.
  - **Via token**: an allotment of 1 token per month worth the bill, with its own pocket.
- Directly paid fixed costs are recorded **manually** on the due date with a freely entered amount (Decision #28).
- **Due date and period** (Decision #79): the due date is written as a **calendar date**. A bill falls in the period if that calendar date **falls within the running period**. Example: period 25 January to 24 February; Rent due on the 5th falls on 5 February, Electricity on the 28th falls on 28 January, both within this period.
  - The 29th, 30th, or 31st in a shorter month falls on the last day of that month `(assumed, confirm)`.
  - The owner may **change the due date for one period only** if a bill shifts; the change does not alter the master data `(assumed, confirm: per-period changes are recorded in the log)`.
- **Bill fund and reminder** (Decision #69): a direct fixed-cost need may have an **expected amount** (optional) and a due date.
  - **Bill fund** = the sum of the expected amounts of all direct fixed costs of the running month that are **not yet paid**.
  - Money is **not held back**: the whole Main Wallet balance remains free to use.
  - If an action would bring the Main Wallet balance **below the bill fund**, the app shows a **reminder before the action runs**: which bills are unpaid, the size of the bill fund, and the Main Wallet balance after the action. The user chooses to continue or to change the action (e.g. use another source).
  - Actions that trigger the reminder: a Transfer from the Main Wallet (to another pocket or savings), adding to the allotment, a direct Other expense, and a shortfall or extra token that takes from the Main Wallet.
  - If the user continues, the log marks that action as **continued after bill reminder**.
  - **Frequency:** for consecutive actions, the reminder appears **once per day per bill**. After the user continues, the reminder for that bill appears again only the next day if the Main Wallet balance is still below the bill fund (Decision #70). Actions continued on the same day are still recorded in the log with the same flag.
- Due-date reminders are sent at D-3 and D-0, configurable per need; if missed, a reminder at D+1 and then it stops. The notification has a quick "Record payment" button that opens a form with the need filled in; the amount is still entered by the user and there is no automatic recording (Decisions #29, #46).

## 12. Period Close and History

- **Period definition** (Decision #71): a "month" is a **period** that starts on a **start date set by the user** in settings (default the 1st) and ends the day before the same start date in the next calendar month. Example: start date 25, the running period is 25 January to 24 February.
  - The start date is limited to 1–28 `(assumed, confirm)` to avoid problems with shorter months.
  - A change of start date takes effect from the next period; the running period and closed periods do not change `(assumed, confirm)`.
  - Each record goes into a period according to its **recording date**; backdated transactions follow rule #54.
- **Salary recorded before the old period is closed:** that salary goes into the new period according to its date, but **Period Close excludes income dated in the new period** when computing the Main Wallet leftover to be divided. So the new salary is not divided when closing the old period (Decision #71).

- The end of the month runs through a **manual Period Close** process: the app shows a summary, then all movements run **after the user approves** (Decision #34). A "time to close the period" reminder is sent through notifications.
- The fate of each pocket at Period Close:
  - Token Pocket: remaining tokens × token value move to the Leftover Pocket; the pocket becomes zero and is filled again when the new month's allotment is approved (Decisions #6, #53).
  - Shortfall Pocket: the remaining balance moves to the Leftover Pocket (Decision #7).
  - Leftover Pocket and Savings Pocket: carried over.
  - Unpaid loan from savings: carried over.
  - **Main Wallet**: the leftover is carried over as the primary choice; the user may divide the leftover among several destinations (carry over, Leftover Pocket, Savings Pocket) with a total exactly matching the leftover; any part not filled in is carried over (Decision #35).
- **Unpaid token-paid bills** (Decision #80): before approving, Period Close warns about every fixed cost paid via token that has not been paid. The user chooses per bill: **pay first** (record the payment, then continue) or **continue the conversion** (leftover tokens go to the Leftover Pocket as usual, and the summary marks "unpaid when the period closed"). Example: 1 Electricity token of 250,000 is unpaid; without this choice, 250,000 would count as thrift.
- **The Period Close summary must be complete** and stored as a history that can be reopened (Decision #44). Contents: remaining tokens per need, total change, total shortfall and Shortfall Pocket usage, unpaid loans, spending per category, comparison with last month, opening and closing balance of each pocket, total income, covers between pockets, extra tokens outside the allotment, Main Wallet movements, fixed costs paid, and loan withdrawals and repayments (with a note on the other pockets that still had leftovers when the loan was continued), and token-paid bills unpaid when the period closed.
- The summary is stored as a **snapshot** when the month is closed; its figures do not change even if corrections are made later.
- **Cross-period report, first version** (Decision #86): (A) trend per need (tokens used versus allotment, total change, total shortfall); (C) variance pattern (net overspend or thrift = change minus shortfall, per need and in total); (D) development of the Leftover Pocket balance, each savings bucket, and loans. The spending-per-category report (B) and the shortfall pattern (E) are deferred; B can be done through CSV export. Display: tables and charts (Decision #87); built in Release 3 (Decision #89).
- Each period's summary can be **exported to CSV** and **to an easily readable form** (PDF `(assumed, confirm: PDF format; the owner's choice read "e.g. PDF")`) (Decision #83). The export contents match the stored snapshot.
- **A closed month is locked.** Backdated transactions are recorded in the running month as corrections with a note of the original date and clearly marked as "backdated" (Decision #54).
- **Backdated entries in reports** (Decision #88): the report's base figures use the **recording period**, so the figures of a closed period match its summary snapshot. Cells containing backdated entries are **marked**, and there is a **"show by event date"** button to see a more accurate picture. Example: a meal on 30 December with a shortfall of 5,000, recorded on 3 January; the base figures show it in January with the "backdated" marker, and in December if the event-date button is used.

## 13. Fund Movement Log

- The log is **append-only**: entries are not edited or deleted. Corrections are made with a reversal entry that references the original entry (Decision #52).
- Each entry contains at least: time, event type, source pocket, destination pocket, amount, reason, trigger reference, period (month), and the related need id (Decisions #8, #52).
- Events recorded: change, shortfall, cover between pockets, extra token outside the allotment, creation and changes of the allotment, conversion of leftover tokens, moving the leftover Shortfall Pocket, withdrawals from the Leftover Pocket, movements between savings buckets, loan withdrawals and repayments, division of the Main Wallet leftover, recording of backdated entries.
- Pocket balances can be recomputed from the log to check consistency.
- Display: one chronological list with minimal filters (pocket, transaction type, month), plus a history tab in each pocket (Decision #43).
- **Backups** (Decision #82): the history is protected against data loss in two ways at once:
  - **Automatic daily on the server**: a database copy is made every day and stored on the VPS and **off the VPS**.
  - **Manual through the app**: a "Download backup" button that gives the owner all data whenever requested (e.g. before Period Close or before updating the app).
  - **Restoring from a backup must be tested** before the app is used for real data.
  - Details (Decision #90): automatic copies are kept for 30 days; the off-VPS copy goes to Google Drive or Dropbox; the manual download comes in two formats (a compressed SQL dump .sql.gz and a ZIP containing one CSV per table); an email goes to the owner if the automatic backup fails.
  - _Shipped since:_ the backup download requires the `backup.export` permission (held by `admin`), and the SQL backup is MySQL-only.
- **History export** (Decision #83): the owner can export the **movement log** to a **CSV** file that opens in a spreadsheet, with a choice of period range. Export does not change any data.

## 14. Notifications

- Channels: **in-app** (with new/read status) and **email via SMTP**. No push to devices (Decisions #22, #51).
- Notifications only inform; the fund movement log remains the source of truth (Decision #21).
- Types are grouped: **Loans, Token, Pockets, Fixed Costs, Schedule** (including Period Close) (Decision #49). The list of types and groups is stored as data.
- Two-level settings: the group as the base, the type can override. Choice per type: off, in-app only, or in-app + email. A type that is not overridden follows its group (Decisions #23, #24).
- **Thresholds** (e.g. tokens running low) are set per need, with the unit chosen by the user (percentage of that month's allotment or number of tokens); if not filled in, the default percentage from the notification type is used. Default figures are filled in by the user through configuration, not hard-coded (Decisions #25, #26, #48).
- **Tokens running low**: one notification per need per month when the threshold is crossed. **Tokens depleted**: a separate notification when tokens reach zero (Decision #55).
- **Email**: important types are sent immediately one by one, other types are combined into a daily digest. Important types can be configured per type. Email content may include amounts related to the notification, but not the overall total balance (Decisions #47, #56).
- Preventing repeated sending: one reminder per type per period (Decision #22).
- **Delivery time and time zone** (Decision #81): the owner enters **one time zone** and **one default delivery hour** in settings, used for all reminders and the daily digest. The owner may **change the hour for a specific type** (e.g. the daily digest in the evening, due-date reminders in the morning). There is no default time zone; the owner fills it in.
  - The owner's time zone is also used for anything that depends on the day: the day boundary for D-3 and D-0, the "once per day" of the bill fund reminder (#70), and period dates (#71) `(assumed, confirm)`.

## Glossary

- **Token**: a fixed-value unit per need (e.g. 1 Food token = 20k).
- **Need**: master data attached to a token value, category, and other attributes.
- **Allotment**: the number of tokens per need for one month.
- **Change**: the difference when the money that left is less than the token value; goes to the Leftover Pocket.
- **Shortfall**: the difference when the money that left is more than the token value; covered from the Shortfall Pocket.
- **Extra token outside the allotment**: use of a token after that month's allotment is used up.
- **Transfer**: movement of money between pockets without changing the total money.
- **Period Close**: the manual end-of-month process that shows a summary and runs the movements after approval.

For the full list of app terms (English UI and code vocabulary), see the [glossary](../development/rombak-inggris/02-glosarium.md).

## 15. Appendix: Decision History

Numbered and only ever growing. A correction is a new entry that quotes the old one. Numbers #1–#56 follow the [initial discussion notes](../archive/catatan-diskusi.md); the exact date of each decision was not recorded, and all were decided in the sessions 2026-11-29 to 2026-12-01 by the owner. Decisions that have changed are marked.

1. Change goes into one shared pocket called the Leftover Pocket (not per category). The Leftover Pocket balance is purely thrift; ordinary shortfalls do not cut into it (sections 3, 7).
2. Shortfall is taken from the Shortfall Pocket, its own budget prepared at the start of the month (sections 3, 7).
3. The Leftover Pocket may cover the Shortfall Pocket only when the Shortfall Pocket is already zero; the cover is marked in the log (section 8).
4. Tokens are created per month from needs as master data (sections 5, 6).
5. The Shortfall Pocket's contents are created like an ordinary need in the master data, its value freely set each month; it is part of the total allotment and needs a special type marker (sections 3, 6).
6. Unused tokens accumulate during the running month; leftovers at the end of the month are converted to a money value and go to the Leftover Pocket. _Its execution was changed by #34 (manual, not automatic)._
7. The leftover Shortfall Pocket at the end of the month goes to the Leftover Pocket. _Its execution was changed by #34._
8. All fund movements between pockets must be recorded in the log; balances can be recomputed from the log (section 13). _The statement "the automatic end-of-month process is written to the log" was changed by #34._
9. The Leftover Pocket balance carries over and accumulates between months; there is a withdraw feature (section 9).
10. Withdrawals from the Leftover Pocket are flexible by purpose: buying (Expense), saving (Transfer), other (section 9).
11. Two-layer money recording: the first layer, and the second layer Category with a free-text Other that must pick a side. _The first layer was renamed and expanded by #14; the example "Saving = income" was corrected by #14._
12. Savings is the third pocket, called the Savings Pocket, tracked by the app and recorded in the log (section 10).
13. Savings Pocket buckets are free-form, named by the user (section 10).
14. The first layer is called Transaction Type with three values Income, Expense, Transfer, seen from the total money (section 4). Corrects #11.
15. There is a Main Wallet that holds salary before it is divided (section 3).
16. The token allotment moves real money from the Main Wallet to token pockets (section 6).
17. Token pockets are created per need (sections 3, 5).
18. A single order for covering shortfalls: Shortfall Pocket, Leftover Pocket, Main Wallet; applies to per-transaction shortfall and depleted tokens (section 8). _It was briefly recorded as "Shortfall Pocket then Main Wallet", then corrected the same day to align with #3._
19. When all three are empty, the shortfall is taken from the Savings Pocket as a loan recorded as negative; repayment is manual and user-input based with three patterns (section 8).
20. An unpaid loan is reminded through a dialog when creating the allotment and through notifications (sections 6, 8).
21. A general notification system usable for many needs (section 14).
22. Notifications through two channels: in-app and SMTP email; needs a backend and scheduler; SMTP credentials in server configuration (section 14).
23. Notifications are configured per type with default values (section 14).
24. Two-level settings (group and type); user-changeable configuration is stored in the database, secrets in server configuration (section 14).
25. The notification threshold is set per need with a default from the notification type (section 14).
26. The threshold unit is chosen by the user per need: percentage or number of tokens (section 14).
27. Fixed costs are of the "fixed" type in the master data with two pay methods chosen per need (section 11).
28. Directly paid fixed costs are recorded manually on the due date with a free amount (section 11).
29. Fixed-cost due-date reminder with a quick "Record payment" button; recording remains manual (section 11).
30. One need, one token value; different tiers are created as separate needs (section 5).
31. Monthly allotment from a draft with three sources; copy last month is the primary choice (section 6).
32. The allotment can be increased and reduced mid-month; reductions return to the Main Wallet and are limited to unused tokens (section 6).
33. A purchase when tokens run out is recorded as an extra token outside the allotment (section 7).
34. The end of the month goes through a manual Period Close with a summary and reminder; a new allotment cannot be created before last month is closed (section 12). Changes the execution of #6, #7, #8 from automatic to manual.
35. The Main Wallet leftover is carried over as the primary choice, and may be divided among several destinations at Period Close (section 12).
36. The Leftover Pocket's contents may be moved to the Main Wallet (section 9).
37. Suggestion when the Leftover Pocket piles up, through notification and on the Period Close screen, with a fixed amount threshold (section 9).
38. Final master data fields of a need, plus convenience fields (section 5).
39. Using many tokens at once is allowed without a daily limit (section 7).
40. The monthly allotment draft can be saved and continued (section 6).
41. Savings buckets have an optional target amount and progress, and may be moved between buckets (section 10).
42. Savings loan: the user chooses the bucket; an empty savings may go negative with a clear marker (section 8).
43. Log: one chronological list with filters, plus a history tab per pocket (section 13).
44. The Period Close summary must be complete and stored as a snapshot history (section 12).
45. Loan reminder: start of the month and every 7 days while unpaid, snooze 7 days (section 8).
46. Due-date reminder: D-3 and D-0, configurable per need; if missed D+1 and then stop (section 11).
47. Email content may include amounts related to the notification, without the total balance (section 14).
48. Default threshold figures are filled in by the user through configuration, not hard-coded (section 14).
49. Notification groups: Loans, Token, Pockets, Fixed Costs, Schedule (section 14).
50. Leftover Pocket suggestion threshold not yet filled in: the suggestion is inactive (section 9).
51. One account first, design ready for multi-user; the app form is a responsive web app + PWA; a backend is needed; no push (sections 2, 14).
52. The main history principle: append-only log, each entry records the period and need, the allotment stores a copy of values, no permanent deletion, snapshot summaries, balances can be recomputed from the log (sections 1, 5, 12, 13).
53. The same token pockets are used continuously between months; the history is protected by the safeguards in #52 (section 12).
54. A closed month is locked; backdated transactions are recorded in the running month with the original date and marked "backdated" (section 12). The main report reference (event date or recording month) was not yet decided.
55. The tokens-running-low trigger fires once per need per month, and a separate depleted notification (section 14).
56. Email: important types immediately one by one, the rest combined into a daily digest (section 14).
57. 2026-12-01 — Project name **Kantong Ajaib**; description: a web app for recording personal income and expenses using a per-need token system, complete with a history to learn from when managing money (section 1).
58. 2026-12-01 — App form: full SPA + PWA, **online-first**: reading can come from cache, recording needs a connection; fully offline work is outside the initial scope (section 14, ADR-001).
59. 2026-12-01 — **Laravel** backend as an API with **MySQL** (already installed locally and on the VPS); **React + TypeScript** front end; one repo (`backend/`, `frontend/`), one server; all business rules live on the server (ADR-001).
60. 2026-12-01 — Secondary project goal: learn React and TypeScript from one's own needs. Beginner-friendly implementation: start with read screens, then simple forms, then data-changing actions (AGENTS.md).
61. 2026-12-01 — Built alone by the owner assisted by Claude Code and Copilot; the owner decides and reviews alone; no client or outside party; documents were written in Indonesian (now translated to English).
62. 2026-12-01 — Version control: local repo on `main`, GitHub remote (`<owner>/Kantong-Ajaib`), strategy `main` + `develop` + feature branches. Review flow: merged by oneself without pull requests (confirmed by #93).
63. 2026-12-01 — Optional documentation packages chosen: data-model, flows, design-system, copilot. The uat, server-access, audit, review-package packages were not chosen.
64. 2026-12-01 — No push notifications; notifications only in-app and by email.
65. 2026-12-01 — Covering shortfalls is **split** when one pocket is not enough: a pocket is used up before moving to the next pocket, each part becomes its own log entry (section 8). Completes #18; answers O7 and confirms the simulation's assumption.
66. 2026-12-01 — Saving from the Main Wallet: two paths at once. (a) A savings row in the monthly allotment draft, transferred when the allotment is approved; (b) a Transfer from the Main Wallet to a savings bucket at any time mid-month as long as the balance is enough. Answers O8; completes #10 and #35 (sections 6, 10).
67. 2026-12-01 — Opening balance is recorded as Income with the **Opening Balance** category into the Main Wallet, not counted as income in the monthly summary, then divided through the normal paths (savings and token rows in the allotment draft, or a Transfer to a savings bucket). Owner's example: 10,000,000 divided into 5,000,000 savings, 2,000,000 Emergency Fund, 3,000,000 tokens. Answers O9 (section 4).
68. 2026-12-01 — Direct expense (fixed cost or Other Expense) exceeding the Main Wallet balance: a dialog with a **suggested order** (Shortfall Pocket, Leftover Pocket, Savings Pocket as a loan); the user accepts with one tap or freely changes the sources and amounts; no rejection; the log marks suggestion accepted or self-selected. Per-transaction shortfall and extra tokens were originally automatic, changed to a dialog in #92. Answers O10 (section 8).
69. 2026-12-01 — Bill fund: direct fixed costs have an optional expected amount; bill fund = the sum of the expected amounts of the running month's unpaid bills. Money is **not held back** and **not left idle**: an action that would bring the Main Wallet balance below the bill fund raises a **reminder before it runs**, the user decides; the log marks "continued after bill reminder". A middle path between option A (left alone) and B (held back). Answers O11 (section 11).
70. 2026-12-01 — Bill fund reminder frequency: **once per day per bill**; actions continued on the same day are still logged with the "continued after bill reminder" flag. Answers O15 (section 11).
71. 2026-12-01 — Period: the user sets the period start date in settings (default the 1st; limited to 1–28, confirmed in #93); the period runs from that date to the day before the same date next month. Salary recorded before the old period is closed goes into the new period according to its date, and Period Close excludes it from the Main Wallet leftover that is divided. Answers O12 (section 12).
72. 2026-12-01 — Dialog before borrowing from the Savings Pocket: whenever the covering order is about to touch savings (including automatic shortfall and extra tokens), a dialog appears with a suggestion to reduce the allotment of need pockets that still have leftovers; a loan that is continued is recorded with a note on the pockets that still had leftovers, and that note appears in the Period Close summary. Answers O13; becomes an exception to the automatic-shortfall assumption in #68 (sections 8, 12).
73. 2026-12-01 — Display of the savings balance when there is a loan: three figures side by side **Expected · Loan (negative, clear) · Available**; may be condensed into one line on a narrow screen. Answers O14; clarifies #19 and #42 (section 10).
74. 2026-12-01 — The PRD module list is confirmed: 01 Master data, 02 Pockets and log, 03 Monthly allotment tokens, 04 Recording transactions, 05 Shortfall cover and loans, 06 Leftover Pocket and Savings, 07 Fixed costs, 08 Period Close and history, 09 Notifications, 10 Accounts and settings (new module). Module 11 Reports is deferred until O2 is answered. Answers O6 (module list section).
75. 2026-12-01 — Scope of staged releases in three stages: Release 1 (modules 10, 01, 02, 03, 04, 05, 06), Release 2 (modules 07 and 08, before the first period ends), Release 3 (module 09). Answers O6.
76. 2026-12-01 — Login with email and password; the first account is created through a server command, with no registration page; a forgotten password is recovered through a server command. Password reset by email is only considered in Release 3. Answers O16 (section 2). _Superseded by registration with OTP verification and email password reset (revision log #174)._
77. 2026-12-01 — Seed categories: categories required by the rules (Salary, Opening Balance, Savings Deposit, Other) plus common ready-to-use Expense category examples (Food, Transport, Rent, Bills, Shopping, Entertainment, Health) that may be changed or archived. Answers O17 (section 4).
78. 2026-12-01 — Bucket suggestion in the loan dialog: the default loan bucket marked by the owner, falling back to the bucket with the largest available balance if none is marked. Only a suggestion; the owner is free to choose another bucket (and may split across several buckets `(assumed, confirm)`). Answers O18 (section 8).
79. 2026-12-01 — A fixed cost's due date is a calendar date; a bill falls in the period if that date falls within the running period; the owner may change the date for one period only (a combination of options A and C). The 29th–31st in short months fall on the last day of the month `(assumed, confirm)`. Answers O19 (section 11).
80. 2026-12-01 — Token-paid fixed-cost bills not yet paid at Period Close: a warning before approving; the user chooses per bill to pay first or continue the conversion to the Leftover Pocket; a continued conversion is marked in the summary "unpaid when the period closed". Answers O20 (section 12).
81. 2026-12-01 — Delivery time: one time zone and one default hour filled in by the owner in settings for all reminders and the daily digest, with the option to change the hour per type (a combination of options A and B). No default time zone. The time zone is also used for the day boundary `(assumed, confirm)`. Answers O21 (section 14).
82. 2026-12-01 — History backup: automatic daily on the server (stored on the VPS and off the VPS) and manual through a "Download backup" button in the app (a combination of options A and B); restoring must be tested before real data. Details: see #90. Answers the backup part of O5 (section 13).
83. 2026-12-01 — History export: the movement log to CSV with a choice of period range, plus each period's summary to CSV and to an easily readable form (PDF `(assumed, confirm)`); a combination of options B and C. Answers the export part of O5 (sections 12, 13).
84. 2026-12-01 — Other text: the app suggests previously used text and provides a "Make category" shortcut for later entries; old entries are not changed (append-only log). No automatic reminder. Answers O3 (section 4).
85. 2026-12-01 — Salary is recorded manually (Income in the Salary category, actual date and amount), with a reminder and a quick "Record salary" button derived from the payday and expected amount in settings; no automatic recording (a combination of options A and B). Answers O4 (sections 4, 14).
86. 2026-12-01 — Contents of the first version of the report: trend per need across periods (A), variance pattern (C), and development of the Leftover Pocket, savings, and loan balances (D). The spending-per-category report (B) and the shortfall pattern (E) are deferred. Answers the contents part of O2 (section 12).
87. 2026-12-01 — Report display form: tables and charts (option B), not tables alone. The chart library is a new dependency not yet chosen and needs owner confirmation. Answers the display-form part of O2 (section 12).
98. 2026-12-01 — Phase 2 scope: master data (categories, needs) and pockets together; archiving a need that still has an allotment in the running period is allowed, effective from the next allotment. Opening balance, salary, and Transfer wait for Phase 5; the Leftover/Savings Pockets wait for Phase 3.
97. 2026-12-01 — The user can set the appearance in Settings > Appearance: theme, font (10 choices, Poppins default), text size, density, corner roundness, accent color, and reduce motion. All stored in the device's localStorage, not on the server (assumed, confirm: the list of choices and default values).
96. 2026-12-01 — UI style moved closer to the reference: subtle gradients on the accent, colored cards for highlights, rounder corners (radius 20), soft shadows; revises the 'no gradients/shadows' part of #95. No frosted glass.
95. 2026-12-01 — UI/UX direction confirmed: light and dark themes from the start, blue-indigo accent, mobile-first, flat look without gradients/glass/shadows, tokens from the owner's reference images (not redistributed in this repository) (details in architecture/04-design-system.md).
94. 2026-12-01 — Phase 0 stack confirmed: Laravel 13 (PHP 8.3), Vite + React 19 + TypeScript with TanStack Query, React Router, vite-plugin-pwa; Sanctum cookie-session authentication; Pest and Vitest + React Testing Library for testing; PDF library deferred; backend and frontend scaffolded together. Completes #57-#64.
93. 2026-12-01 — The wording of the Problem Statement in the PRD, the review flow (merged by oneself without pull requests), and the period start date 1-28 taking effect from the next period were confirmed by the owner. Confirms the assumptions in #62 and #71.
92. 2026-12-01 — Per-transaction shortfall and extra tokens **always use a dialog** with the same suggested covering order as #68 (Shortfall Pocket, Leftover Pocket, Savings Pocket); there is no more automatic covering without a dialog. Changes the assumption in #68 and #72.
91. 2026-12-01 — Money amounts are stored with **two decimal digits (cents)**, not whole rupiah integers; a fixed token value must be positive. Report chart library: **Chart.js with react-chartjs-2** (answers O2).
90. 2026-12-01 — Backup details: the daily automatic copy is kept for 30 days only (no monthly copies); the off-VPS copy goes to Google Drive or Dropbox (choose one in Phase 0); manual download is available in two formats, a compressed SQL dump (.sql.gz) and a ZIP containing one CSV per table; the owner is notified by email if the automatic backup fails. Completes #82. Answers O22. Note: the failed-backup email notification uses SMTP outside module 09 (Release 4), so it needs its own mechanism before Release 4 (assumed, confirm).
89. 2026-12-01 — Release order changed to four stages: module 11 (reports) in **Release 3** and module 09 (notifications) shifts to **Release 4**, because the app's core function is learning from history (#52). Changes #75. Before Release 4, reminders are only markers on screen. Answers the release part of O2.
88. 2026-12-01 — Report reference for backdated entries: base figures by recording period (matching the summary snapshot), cells containing backdated entries are marked, and a "show by event date" button (a combination of options A and B). Completes #54. Answers O1 (section 12).
