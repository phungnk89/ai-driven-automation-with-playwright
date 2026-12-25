// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Reload clears generated elements', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify no "Delete" buttons are present.
    await page.goto('/add_remove_elements/');
    const addButton = page.getByRole('button', { name: 'Add Element' });
    const deleteButtons = page.getByRole('button', { name: 'Delete' });
    await expect(deleteButtons).toHaveCount(0);

    // 2. Click "Add Element" twice and verify exactly two "Delete" buttons are visible.
    await addButton.click();
    await addButton.click();
    await expect(deleteButtons).toHaveCount(2);

    // 3. Reload the page and verify the heading and "Add Element" button are visible and no "Delete" buttons remain.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Add/Remove Elements' })).toBeVisible();
    await expect(addButton).toBeVisible();
    await expect(deleteButtons).toHaveCount(0);
  });
});
