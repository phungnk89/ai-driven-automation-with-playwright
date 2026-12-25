import { Page, Locator } from '@playwright/test';

export class CheckboxPage {
  readonly page: Page;
  readonly checkboxes: Locator;

  constructor(page: Page) {
    this.page = page;
    this.checkboxes = page.locator('#checkboxes input[type="checkbox"]');
  }

  async goto() {
    await this.page.goto('/checkboxes');
  }

  checkbox(index: 0 | 1): Locator {
    return this.checkboxes.nth(index);
  }

  async setChecked(index: 0 | 1, checked: boolean) {
    await this.checkbox(index).setChecked(checked);
  }
}
