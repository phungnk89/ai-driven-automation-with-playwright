// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Add again after deleting all elements', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify "Add Element" is visible with no "Delete" buttons.
    await page.goto('/add_remove_elements/');
    const addButton = page.getByRole('button', { name: 'Add Element' });
    const deleteButtons = page.getByRole('button', { name: 'Delete' });
    await expect(addButton).toBeVisible();
    await expect(deleteButtons).toHaveCount(0);

    // 2. Click "Add Element" once, then click the resulting "Delete" button; verify no "Delete" buttons remain.
    await addButton.click();
    await expect(deleteButtons).toHaveCount(1);
    await deleteButtons.click();
    await expect(deleteButtons).toHaveCount(0);

    // 3. Click "Add Element" again and verify exactly one new "Delete" button is visible and "Add Element" remains available.
    await addButton.click();
    await expect(deleteButtons).toHaveCount(1);
    await expect(addButton).toBeVisible();
  });
});
