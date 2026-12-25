import { Page, Locator } from '@playwright/test';

export class SecurePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly usernameLabel: Locator;
  readonly logoutLink: Locator;
  readonly flash: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /Secure Area/, level: 2 });
    this.usernameLabel = page.locator('span#username');
    this.logoutLink = page.getByRole('link', { name: 'Logout' });
    this.flash = page.locator('#flash');
  }

  async goto() {
    await this.page.goto('/secure');
  }

  async logout() {
    await this.logoutLink.click();
  }
}
