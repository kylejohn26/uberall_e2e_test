import { expect, type Locator, type Page } from '@playwright/test';

export const BANKING_CUSTOMER_URL =
  'https://www.globalsqa.com/angularJs-protractor/BankingProject/#/customer';

export class CustomerLoginPage {
  readonly page: Page;

  readonly customerNameDropdown: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.customerNameDropdown = page.locator('select#userSelect');
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  /** `fullName` must match the customer `<option>` label (e.g. from login JSON). */
  async selectCustomerByFullName(fullName: string): Promise<void> {
    await this.customerNameDropdown.selectOption({ label: fullName });
    await expect(this.customerNameDropdown.locator('option:checked')).toHaveText(fullName);
    await this.loginButton.click();
    await expect(this.page).toHaveURL(/\/#\/account$/);
  }
}


