import { expect, type Locator, type Page } from '@playwright/test';

/** Logged-in account route (`#/account`). */
export const BANKING_ACCOUNT_URL =
  'https://www.globalsqa.com/angularJs-protractor/BankingProject/#/account';

/**
 * Account shell: welcome line, account `<select id="accountSelect">`, tab buttons, nested deposit/withdraw views.
 * Submit buttons reuse labels “Deposit” / “Withdraw”; use `.last()` vs the tab row’s first match.
 */
export class AccountPage {
  readonly page: Page;

  readonly logoutButton: Locator;
  readonly transactionsTab: Locator;
  /** Tab label is “Deposit” (not “Deposits”). */
  readonly depositTab: Locator;
  /** App spelling: “Withdrawl”. */
  readonly withdrawlTab: Locator;

  /** Account picker; displayed value (e.g. `1004`) should match “Account Number :” in the summary row. */
  readonly accountDropdown: Locator;

  /** `Welcome <span class="fontBig">…</span> !!` */
  readonly welcomeBanner: Locator;
  readonly loggedInUserName: Locator;

  readonly accountSummaryRow: Locator;
  readonly accountNumberValue: Locator;
  readonly balanceValue: Locator;
  readonly currencyValue: Locator;

  readonly depositAmountInput: Locator;
  readonly depositSubmitButton: Locator;
  /** Shown in the deposit panel after a successful submit (`Deposit Successful`). */
  readonly depositSuccessMessage: Locator;

  readonly withdrawAmountInput: Locator;
  readonly withdrawSubmitButton: Locator;
  /** Withdraw panel success copy (`Transaction successful`). */
  readonly withdrawSuccessMessage: Locator;

  readonly transactionsTable: Locator;

  /** Shown on `#/listTx` when the demo has date filters (`showDate`). */
  readonly transactionsStartDateInput: Locator;
  readonly transactionsEndDateInput: Locator;

  constructor(page: Page) {
    this.page = page;

    this.logoutButton = page.getByRole('button', { name: 'Logout' });
    this.transactionsTab = page.getByRole('button', { name: 'Transactions' });
    this.depositTab = page.getByRole('button', { name: 'Deposit' }).first();
    this.withdrawlTab = page.getByRole('button', { name: 'Withdrawl' });

    this.accountDropdown = page.locator('select#accountSelect');

    this.welcomeBanner = page.locator('strong').filter({ hasText: 'Welcome' });
    this.loggedInUserName = page.locator('span.fontBig');

    this.accountSummaryRow = page.locator('div.center').filter({ hasText: 'Account Number' });
    this.accountNumberValue = this.accountSummaryRow.locator('strong').nth(0);
    this.balanceValue = this.accountSummaryRow.locator('strong').nth(1);
    this.currencyValue = this.accountSummaryRow.locator('strong').nth(2);

    const depositForm = page.locator('form').filter({ has: page.getByText('Amount to be Deposited') });
    this.depositAmountInput = depositForm.getByPlaceholder('amount');
    this.depositSubmitButton = page.getByRole('button', { name: 'Deposit' }).last();
    this.depositSuccessMessage = page.locator('.mainBox').getByText('Deposit Successful');

    const withdrawForm = page.locator('form').filter({ has: page.getByText('Amount to be Withdrawn') });
    this.withdrawAmountInput = withdrawForm.getByPlaceholder('amount');
    this.withdrawSubmitButton = page.getByRole('button', { name: 'Withdraw' }).last();
    this.withdrawSuccessMessage = page.locator('.mainBox').getByText('Transaction successful');

    this.transactionsTable = page.locator('table.table-bordered');
    this.transactionsStartDateInput = page.locator('#start');
    this.transactionsEndDateInput = page.locator('#end');
  }

  // --- Transaction table (`#/listTx`; amounts are plain numbers, type is Credit / Debit)

  depositCreditRow(amount: number): Locator {
    return this.transactionsTable
      .locator('tbody tr')
      .filter({ hasText: String(amount) })
      .filter({ hasText: 'Credit' });
  }

  withdrawDebitRow(amount: number): Locator {
    return this.transactionsTable
      .locator('tbody tr')
      .filter({ hasText: String(amount) })
      .filter({ hasText: 'Debit' });
  }

  // --- Navigation (`#/account` vs `#/listTx`)

  /** From `#/account` only — not available on `#/listTx`. */
  async openTransactionsTab(): Promise<void> {
    await this.transactionsTab.scrollIntoViewIfNeeded();

    // Demo app can intermittently ignore the first click; retry briefly.
    for (let attempt = 1; attempt <= 3; attempt++) {
      await this.transactionsTab.click();

      try {
        await expect(this.page).toHaveURL(/\/#\/listTx$/, { timeout: 4_000 });
        await expect(this.transactionsTable).toBeVisible({ timeout: 4_000 });
        return;
      } catch {
        if (attempt === 3) break;
      }
    }

    throw new Error(`Could not open Transactions tab. Current URL: ${this.page.url()}`);
  }

  /** After `#/listTx`, return to account shell for Deposit / Withdrawl tabs. */
  async returnToAccount(): Promise<void> {
    await this.page.goto(BANKING_ACCOUNT_URL);
    await expect(this.transactionsTab).toBeVisible();
  }

  // --- Assertions

  async expectWelcomeMessageVisible(): Promise<void> {
    await expect(this.welcomeBanner).toBeVisible();
    await expect(this.loggedInUserName).toBeVisible();
  }

  async expectDepositCreditRow(amount: number): Promise<void> {
    await expect(this.depositCreditRow(amount)).toBeVisible({ timeout: 20_000 });
  }

  async expectWithdrawDebitRow(amount: number): Promise<void> {
    await expect(this.withdrawDebitRow(amount)).toBeVisible({ timeout: 20_000 });
  }

  // --- Deposit / withdraw actions

  async depositAmount(): Promise<void> {
    await this.depositTab.click();
    await expect(this.depositAmountInput).toBeVisible();
    await this.depositAmountInput.fill('100');
    await this.depositSubmitButton.click();
    await expect(this.depositSuccessMessage).toBeVisible();
    await this.page.waitForTimeout(2000);
  }

  async withdrawAmount(): Promise<void> {
    await this.withdrawlTab.click();
    await expect(this.withdrawAmountInput).toBeVisible();
    await this.withdrawAmountInput.fill('50');
    await this.withdrawSubmitButton.click();
    await expect(this.withdrawSuccessMessage).toBeVisible();
    await this.page.waitForTimeout(2000);
  }

  // --- Composed flows (open Transactions + assert row; use once from `#/account`)

  async depositAmountVerifier(): Promise<void> {
    await this.openTransactionsTab();
    await this.expectDepositCreditRow(100);
  }

  async withdrawAmountVerifier(): Promise<void> {
    await this.openTransactionsTab();
    await this.expectWithdrawDebitRow(50);
  }
}
