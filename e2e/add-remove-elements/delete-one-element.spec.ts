// spec: specs/add-remove-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Add/Remove Elements', () => {
  test('Delete one of several elements', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/add_remove_elements/ and verify no "Delete" buttons are present.
    await page.goto('/add_remove_elements/');
    const addButton = page.getByRole('button', { name: 'Add Element' });
    const deleteButtons = page.getByRole('button', { name: 'Delete' });
    await expect(deleteButtons).toHaveCount(0);

    // 2. Click "Add Element" three times and verify exactly three "Delete" buttons are visible.
    await addButton.click();
    await addButton.click();
    await addButton.click();
    await expect(deleteButtons).toHaveCount(3);

    // 3. Click one "Delete" button and verify exactly two remain while "Add Element" stays visible.
    await deleteButtons.first().click();
    await expect(deleteButtons).toHaveCount(2);
    await expect(addButton).toBeVisible();
  });
});
