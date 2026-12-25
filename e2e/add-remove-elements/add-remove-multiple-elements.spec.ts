// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Add multiple elements', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify the "Add Element" button is visible and no "Delete" buttons are present.
    await page.goto('/add_remove_elements/');
    const addButton = page.getByRole('button', { name: 'Add Element' });
    const deleteButtons = page.getByRole('button', { name: 'Delete' });
    await expect(addButton).toBeVisible();
    await expect(deleteButtons).toHaveCount(0);

    // 2. Click "Add Element" three times.
    await addButton.click();
    await addButton.click();
    await addButton.click();

    // 3. Verify exactly three "Delete" buttons are visible and the "Add Element" button remains visible.
    await expect(deleteButtons).toHaveCount(3);
    await expect(addButton).toBeVisible();
  });
});
