import { test, expect } from '../../fixtures/baseTest';

test.describe('Autocomplete Functionality', () => {
  test('@smoke @regression should show suggestions when typing fruit name', async ({
    autocompletePage,
  }) => {
    await test.step('Open the autocomplete page and type a letter', async () => {
      await autocompletePage.goto();
      await autocompletePage.typeFruit('a');
    });

    await test.step('Verify suggestions are shown', async () => {
      await expect(autocompletePage.suggestionsList).toBeVisible();
      await expect(autocompletePage.statusText).toContainText('suggestions');
    });
  });

  test('@regression should select a suggestion and update the selected text', async ({
    autocompletePage,
  }) => {
    await test.step('Open the page and type a fruit name', async () => {
      await autocompletePage.goto();
      await autocompletePage.typeFruit('apple');
    });

    await test.step('Select a suggestion and verify the selected text', async () => {
      await autocompletePage.selectSuggestion('Apple');
      await expect(autocompletePage.selectedText).toContainText('Apple');
    });
  });
});
