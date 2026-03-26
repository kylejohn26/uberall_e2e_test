import { expect, type Locator, type Page } from '@playwright/test';

export const BANKING_LOGIN_URL =
  'https://www.globalsqa.com/angularJs-protractor/BankingProject/#/login';

/**
 * XYZ Bank landing (`#/login`): Home, Customer Login, Bank Manager Login.
 */
export class LoginPage {
  readonly page: Page;

  readonly homeButton: Locator;
  readonly customerLoginButton: Locator;
  readonly bankManagerLoginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.homeButton = page.getByRole('button', { name: 'Home' });
    this.customerLoginButton = page.getByRole('button', { name: 'Customer Login' });
    this.bankManagerLoginButton = page.getByRole('button', { name: 'Bank Manager Login' });
  }

  async goto(): Promise<void> {
    await this.page.goto(BANKING_LOGIN_URL);
  }

  async clickCustomerLogin(): Promise<void> {
    await this.customerLoginButton.click();
    await expect(this.page).toHaveURL(/\/#\/customer$/);
  }

  async clickBankManagerLogin(): Promise<void> {
    await this.bankManagerLoginButton.click();
    await expect(this.page).toHaveURL(/\/#\/manager$/);
  }
}
