// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Add one element', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify the "Add Element" button is visible.
    await page.goto('/add_remove_elements/');
    await expect(page.getByRole('button', { name: 'Add Element' })).toBeVisible();

    // 2. Click "Add Element" once.
    await page.getByRole('button', { name: 'Add Element' }).click();

    // 3. Verify exactly one "Delete" button is visible and the "Add Element" button remains visible.
    await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Add Element' })).toBeVisible();
  });
});
