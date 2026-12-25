// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Delete all added elements', async ({ page }) => {
    let addButton: import('@playwright/test').Locator;
    let deleteButtons: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify no "Delete" buttons are present.', async () => {
      await page.goto('/add_remove_elements/');
      addButton = page.getByRole('button', { name: 'Add Element' });
      deleteButtons = page.getByRole('button', { name: 'Delete' });
      await expect(deleteButtons).toHaveCount(0);
    });

    await test.step('Click "Add Element" three times and verify exactly three "Delete" buttons are visible.', async () => {
      await addButton.click();
      await addButton.click();
      await addButton.click();
      await expect(deleteButtons).toHaveCount(3);
    });

    await test.step('Click the remaining "Delete" buttons one at a time until none remain; verify no "Delete" buttons are present and "Add...', async () => {
      await deleteButtons.first().click();
      await deleteButtons.first().click();
      await deleteButtons.click();
      await expect(deleteButtons).toHaveCount(0);
      await expect(addButton).toBeVisible();
    });
  });
});
