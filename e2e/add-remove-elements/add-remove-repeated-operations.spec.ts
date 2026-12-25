// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Repeated add and delete operations', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify "Add Element" is visible with no "Delete" buttons.
    await page.goto('/add_remove_elements/');
    const addButton = page.getByRole('button', { name: 'Add Element' });
    const deleteButtons = page.getByRole('button', { name: 'Delete' });
    await expect(addButton).toBeVisible();
    await expect(deleteButtons).toHaveCount(0);

    // 2. Click "Add Element" ten times; verify exactly ten "Delete" buttons are visible and "Add Element" remains available.
    for (let i = 0; i < 10; i++) {
      await addButton.click();
    }
    await expect(deleteButtons).toHaveCount(10);
    await expect(addButton).toBeVisible();

    // 3. Click "Delete" ten times, removing each generated button; verify no "Delete" buttons are present and "Add Element" remains available.
    for (let i = 0; i < 10; i++) {
      await deleteButtons.first().click();
    }
    await expect(deleteButtons).toHaveCount(0);
    await expect(addButton).toBeVisible();
  });
});
