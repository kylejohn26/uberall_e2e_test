import type { Page } from '@playwright/test';

import { AccountPage } from './accountPage';
import { CustomerLoginPage } from './customerLoginPage';
import { LoginPage } from './loginPage';

/**
 * Single entry point for POMs: `const pageManager = new PageManager(page)`.
 */
export class PageManager {
  readonly login: LoginPage;
  readonly customerLogin: CustomerLoginPage;
  readonly account: AccountPage;

  constructor(page: Page) {
    this.login = new LoginPage(page);
    this.customerLogin = new CustomerLoginPage(page);
    this.account = new AccountPage(page);
  }
}

export { AccountPage, CustomerLoginPage, LoginPage };
export { BANKING_ACCOUNT_URL } from './accountPage';
export { BANKING_CUSTOMER_URL } from './customerLoginPage';
export { BANKING_LOGIN_URL } from './loginPage';
