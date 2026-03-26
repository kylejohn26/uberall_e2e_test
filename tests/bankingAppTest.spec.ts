import { test, expect, type Page } from '@playwright/test';

import { screenshotStep } from './helpers/allureSteps';
import { getBankingCustomer, loadLoginUsers } from './helpers/loadLoginUsers';
import { PageManager } from '../pages/pageManager';

const loginUsers = loadLoginUsers();
const bankingCustomer = getBankingCustomer(loginUsers);

async function loginAsBankingCustomer(
  pageManager: PageManager,
  page: Page,
  customerDisplayName: string,
) {
  const { login, customerLogin } = pageManager;

  await login.goto();
  await login.clickCustomerLogin();
  await customerLogin.selectCustomerByFullName(customerDisplayName);
  await screenshotStep(page, 'Customer selected and logged in');
}

test.describe('Banking — globalsqa XYZ Bank', () => {
  test.describe.configure({ mode: 'parallel' });

  test.beforeEach(async ({ context }) => {
    await context.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test('1.1 - Deposit 100 USD and verify credit transaction', async ({ page }) => {
    const pageManager = new PageManager(page);
    const { account } = pageManager;

    await loginAsBankingCustomer(pageManager, page, bankingCustomer);

    await account.expectWelcomeMessageVisible();
    await screenshotStep(page, 'Assert welcome and account summary');

    await account.depositAmount();
    await screenshotStep(page, 'Deposit 100 and confirm success');

    await account.openTransactionsTab();
    await screenshotStep(page, 'Open Transactions tab');

    await account.expectDepositCreditRow(100);
    await screenshotStep(page, 'Assert Credit row for amount 100');
  });

  test('1.2 - Withdraw 50 USD and verify balance and Debit transaction', async ({ page }) => {
    const pageManager = new PageManager(page);
    const { account } = pageManager;

    await loginAsBankingCustomer(pageManager, page, bankingCustomer);

    await account.depositAmount();
    await account.depositAmountVerifier();
    await account.returnToAccount();
    await screenshotStep(page, 'Deposit 100 to fund account');

    await account.withdrawAmount();
    await account.openTransactionsTab();
    await screenshotStep(page, 'Withdraw 50');

    await account.expectWithdrawDebitRow(50);
    await screenshotStep(page, 'Assert Debit row for amount 50');
  });

  test('1.3 - Deposit rejects non-numeric and empty amount', async ({ page }) => {
    const pageManager = new PageManager(page);
    const { account } = pageManager;

    await loginAsBankingCustomer(pageManager, page, bankingCustomer);

    await account.depositTab.click();
    await expect(account.depositAmountInput).toBeVisible();
    await screenshotStep(page, 'Open Deposit tab');

    await account.depositAmountInput.click();
    await page.keyboard.type('abc');
    await expect(account.depositAmountInput).toHaveValue('');
    await screenshotStep(page, 'Type invalid characters — field stays empty');

    await account.depositSubmitButton.click();
    await expect(account.depositSuccessMessage).not.toBeVisible();
    await screenshotStep(page, 'Submit with invalid input — no success message');

    await account.depositAmountInput.fill('');
    await account.depositSubmitButton.click();
    await expect(account.depositSuccessMessage).not.toBeVisible();
    await screenshotStep(page, 'Submit empty amount — no success message');
  });
});
