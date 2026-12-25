// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Reload clears generated elements', async ({ page }) => {
    let addButton: import('@playwright/test').Locator;
    let deleteButtons: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify no "Delete" buttons are present.', async () => {
      await page.goto('/add_remove_elements/');
      addButton = page.getByRole('button', { name: 'Add Element' });
      deleteButtons = page.getByRole('button', { name: 'Delete' });
      await expect(deleteButtons).toHaveCount(0);
    });

    await test.step('Click "Add Element" twice and verify exactly two "Delete" buttons are visible.', async () => {
      await addButton.click();
      await addButton.click();
      await expect(deleteButtons).toHaveCount(2);
    });

    await test.step('Reload the page and verify the heading and "Add Element" button are visible and no "Delete" buttons remain.', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: 'Add/Remove Elements' })).toBeVisible();
      await expect(addButton).toBeVisible();
      await expect(deleteButtons).toHaveCount(0);
    });
  });
});
