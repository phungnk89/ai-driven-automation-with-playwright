import { Page, Locator } from '@playwright/test';

export class AutocompletePage {
  readonly page: Page;
  readonly autocompleteInput: Locator;
  readonly suggestionsList: Locator;
  readonly statusText: Locator;
  readonly selectedText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.autocompleteInput = page.locator('#autocomplete');
    this.suggestionsList = page.locator('#suggestions');
    this.statusText = page.locator('#status');
    this.selectedText = page.locator('#selected');
  }

  async goto() {
    await this.page.goto('/autocomplete');
  }

  async typeFruit(text: string) {
    await this.autocompleteInput.fill(text);
  }

  async selectSuggestion(text: string) {
    // click() auto-waits for the suggestion to be actionable.
    await this.suggestionsList.locator('li', { hasText: text }).click();
  }
}
