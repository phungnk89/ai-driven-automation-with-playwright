// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Add multiple elements', async ({ page }) => {
    let addButton: import('@playwright/test').Locator;
    let deleteButtons: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify the "Add Element" button is visible an...', async () => {
      await page.goto('/add_remove_elements/');
      addButton = page.getByRole('button', { name: 'Add Element' });
      deleteButtons = page.getByRole('button', { name: 'Delete' });
      await expect(addButton).toBeVisible();
      await expect(deleteButtons).toHaveCount(0);
    });

    await test.step('Click "Add Element" three times.', async () => {
      await addButton.click();
      await addButton.click();
      await addButton.click();
    });

    await test.step('Verify exactly three "Delete" buttons are visible and the "Add Element" button remains visible.', async () => {
      await expect(deleteButtons).toHaveCount(3);
      await expect(addButton).toBeVisible();
    });
  });
});
