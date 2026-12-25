// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Initial page state', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/.
    await page.goto('/add_remove_elements/');

    // 2. Verify the page heading "Add/Remove Elements" is visible.
    await expect(page.getByRole('heading', { name: 'Add/Remove Elements' })).toBeVisible();

    // 3. Verify the "Add Element" button is visible.
    await expect(page.getByRole('button', { name: 'Add Element' })).toBeVisible();

    // 4. Verify no "Delete" buttons are present.
    await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
  });
});
