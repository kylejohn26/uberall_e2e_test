# Uberall_e2e — Playwright (XYZ Bank demo)

## Requirements checklist

| Requirement | How it’s met |
|-------------|----------------|
| **Test runs and passes from the CLI** | `npx playwright test` (see [Run](#run)). Chromium is the default project in `playwright.config.ts`. |
| **Final assertion (step 9) uses the framework assertion library** | Step 9 uses Playwright Test’s `expect` API: `await expect(account.depositCreditRow(100)).toBeVisible({ timeout: 20_000 })` in `tests/bankingAppTest.spec.ts`. |
| **README or comments explaining the approach** | This file + numbered step comments in the deposit spec. |

## Approach

- **Numbered tests**: Cases are titled `1.1 - …`, `1.2 - …`, `1.3 - …` so CLI/HTML reporters show the hierarchy like `Banking — globalsqa XYZ Bank › 1.1 - …`.
- **Allure Report**: Playwright writes raw results to `allure-results/`. After each logical block, tests call **`screenshotStep(page, 'Title')`** (`tests/helpers/allureSteps.ts`) so Allure still gets **named steps with a full-page PNG** without wrapping actions in nested callbacks. Generate and open the HTML report with the npm scripts below.
- **Page Object Model**: Selectors and URLs live in `pages/loginPage.ts`, `pages/customerLoginPage.ts`, and `pages/accountPage.ts`. Tests import a single **`PageManager`** (`pages/pageManager.ts`) that wires those classes to the current `page`.
- **Login users (JSON)**: Banking tests read **`test-data/login-users.json`** (gitignored). The committed example defaults to **Harry Potter** and also lists Hermoine, Ron, Albus, and Neville (globalsqa spellings). See [Login users JSON](#banking-configure-login-json) and [How to change which user runs the banking tests](#how-to-change-which-user-runs-the-banking-tests).
- **External app**: [globalsqa XYZ Bank](https://www.globalsqa.com/angularJs-protractor/BankingProject/#/login) (AngularJS). `localStorage` is cleared before each test via `addInitScript` so data stays predictable.
- **Assertions**: All checks use `@playwright/test` `expect` (visibility, URL, input values, table rows). The transactions table shows amounts as plain numbers (`100`) and types `Credit` / `Debit`, not `$100`.
- **Timing**: A 2s wait after deposit submit gives the demo time to persist transactions before opening the Transactions tab.
- **Terminal output**: The **`list`** reporter prints each test as it finishes (`✓ … 1.1 - …`) and ends with `3 passed (10.9s)`. Banking specs use **`describe.configure({ mode: 'serial' })`** so `1.1 → 1.2 → 1.3` stay in order in the terminal.

## Optional enhancements included

1. **POM** — Described above; `PageManager` is the single import for tests.
2. **Withdrawal test** — Deposits `100`, withdraws `50`, asserts balance changes by +100 / −50 (demo balances may start non-zero) and a `Debit` row for `50`.
3. **Negative test** — Non-numeric text leaves the number input empty; submit does not show “Deposit Successful”. Empty submit also avoids success.

## Run

```bash
npm install
npx playwright install chromium
```

### Banking: configure login JSON

**Where to edit (local only, not committed):** `test-data/login-users.json`

```bash
cp test-data/login-users.example.json test-data/login-users.json
```

The example file sets **Harry Potter** as the main customer and includes the other demo customers from the [globalsqa customer page](https://www.globalsqa.com/angularJs-protractor/BankingProject/#/customer) (spellings match the demo: *Hermoine*, *Weasly*).

```json
{
  "globalsqaBanking": {
    "customerDisplayName": "Harry Potter",
    "customers": {
      "harry": "Harry Potter",
      "hermoine": "Hermoine Granger",
      "ron": "Ron Weasly",
      "albus": "Albus Dumbledore",
      "neville": "Neville Longbottom"
    }
  }
}
```

### How to change which user runs the banking tests

1. **Default for the whole suite (recommended)**  
   Edit **`customerDisplayName`** in `test-data/login-users.json` to any exact dropdown label (e.g. `"Ron Weasly"`).  
   The spec uses `getBankingCustomer(loginUsers)`, which returns that field.

2. **Switch in code without changing the default**  
   In `tests/bankingAppTest.spec.ts`, change the `bankingCustomer` line to pass a key from `customers`:

   ```typescript
   const bankingCustomer = getBankingCustomer(loginUsers, 'ron');
   ```

   Valid keys in the example file: **`harry`**, **`hermoine`**, **`ron`**, **`albus`**, **`neville`**.

3. **Add or rename keys**  
   Under **`globalsqaBanking.customers`**, add `"myKey": "Exact Label From Dropdown"`, then use `getBankingCustomer(loginUsers, 'myKey')`.

Then:

```bash
npx playwright test
```

Run only banking specs:

```bash
npx playwright test tests/bankingAppTest.spec.ts
```

Playwright HTML report:

```bash
npx playwright show-report
```

### Allure Report

**Clear old results and generated HTML** (avoids duplicate test rows after renames or stale runs — removes `allure-results/` and `allure-report/`):

```bash
rm -rf allure-results allure-report
```

On **Windows (PowerShell)**:

```powershell
Remove-Item -Recurse -Force allure-results, allure-report -ErrorAction SilentlyContinue
```

After a run, generate static HTML and open it:

```bash
npx playwright test
npm run allure:generate
npm run allure:open
```

Or serve results directly (no `allure-report` folder):

```bash
npm run allure:serve
```

One-shot (run tests, generate, open — may block on `allure:open`):

```bash
npm run test:allure
```

In the Allure UI, open a test case → **Steps** — each step lists an attached **screenshot** (full page) taken right after that step completes.
