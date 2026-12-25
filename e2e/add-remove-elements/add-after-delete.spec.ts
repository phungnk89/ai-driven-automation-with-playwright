// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Add again after deleting all elements', async ({ page }) => {
    let addButton: import('@playwright/test').Locator;
    let deleteButtons: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify "Add Element" is visible with no "Dele...', async () => {
      await page.goto('/add_remove_elements/');
      addButton = page.getByRole('button', { name: 'Add Element' });
      deleteButtons = page.getByRole('button', { name: 'Delete' });
      await expect(addButton).toBeVisible();
      await expect(deleteButtons).toHaveCount(0);
    });

    await test.step('Click "Add Element" once, then click the resulting "Delete" button; verify no "Delete" buttons remain.', async () => {
      await addButton.click();
      await expect(deleteButtons).toHaveCount(1);
      await deleteButtons.click();
      await expect(deleteButtons).toHaveCount(0);
    });

    await test.step('Click "Add Element" again and verify exactly one new "Delete" button is visible and "Add Element" remains available.', async () => {
      await addButton.click();
      await expect(deleteButtons).toHaveCount(1);
      await expect(addButton).toBeVisible();
    });
  });
});
