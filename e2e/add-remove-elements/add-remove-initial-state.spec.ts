// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/add_remove_elements/.', async () => {
      await page.goto('/add_remove_elements/');
    });

    await test.step('Verify the page heading "Add/Remove Elements" is visible.', async () => {
      await expect(page.getByRole('heading', { name: 'Add/Remove Elements' })).toBeVisible();
    });

    await test.step('Verify the "Add Element" button is visible.', async () => {
      await expect(page.getByRole('button', { name: 'Add Element' })).toBeVisible();
    });

    await test.step('Verify no "Delete" buttons are present.', async () => {
      await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
    });
  });
});
