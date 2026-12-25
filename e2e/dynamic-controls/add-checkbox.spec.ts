// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Add checkbox when removed shows loading then restores it unchecked', async ({ page }) => {
    const checkboxExample = page.locator('#checkbox-example');
    const button = checkboxExample.locator('button');
    const loading = checkboxExample.locator('#loading');
    const checkboxes = checkboxExample.locator('input[type="checkbox"]');
    const message = checkboxExample.locator('#message');

    await test.step("Navigate to /dynamic_controls and click 'Remove' in #checkbox-example.", async () => {
      await page.goto('/dynamic_controls');
      await button.click();

      // expect: The loading indicator is shown and the button is disabled during the wait.
      await expect(loading).toBeVisible();
      await expect(button).toBeDisabled();
    });

    await test.step("Wait until the button reads 'Add' and the message 'It's gone!' is visible, then click 'Add'.", async () => {
      await expect(button).toHaveText('Add', { timeout: 6000 });
      await expect(message).toHaveText("It's gone!", { timeout: 6000 });
      await button.click();

      // expect: Immediately the 'Add' button becomes disabled.
      await expect(button).toBeDisabled();
      await expect(button).toHaveText('Add');

      // expect: The old 'It's gone!' message is removed.
      await expect(message).toHaveCount(0);

      // expect: A visible #loading element with 'Wait for it...' appears again.
      await expect(loading).toBeVisible();
      await expect(loading).toContainText('Wait for it...');
    });

    await test.step('Wait for the add operation to complete.', async () => {
      // expect: Exactly one checkbox input is present in #checkbox-example and it is unchecked.
      await expect(checkboxes).toHaveCount(1, { timeout: 6000 });
      await expect(checkboxes.first()).not.toBeChecked();

      // expect: Text 'A checkbox' is visible.
      await expect(checkboxExample.getByText('A checkbox')).toBeVisible();

      // expect: The button is re-enabled and reads 'Remove'.
      await expect(button).toBeEnabled({ timeout: 6000 });
      await expect(button).toHaveText('Remove');

      // expect: #message shows 'It's back!' and #loading is hidden.
      await expect(message).toHaveText("It's back!", { timeout: 6000 });
      await expect(loading).toBeHidden();
    });
  });
});
