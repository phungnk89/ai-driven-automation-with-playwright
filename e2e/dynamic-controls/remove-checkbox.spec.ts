// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Remove checkbox shows loading then removes it', async ({ page }) => {
    const checkboxExample = page.locator('#checkbox-example');
    const button = checkboxExample.locator('button');
    const loading = checkboxExample.locator('#loading');
    const checkboxes = checkboxExample.locator('input[type="checkbox"]');

    await test.step("Navigate to /dynamic_controls and click the 'Remove' button in #checkbox-example.", async () => {
      await page.goto('/dynamic_controls');
      await button.click();

      // expect: Immediately the button becomes disabled and still reads 'Remove'.
      await expect(button).toBeDisabled();
      await expect(button).toHaveText('Remove');

      // expect: A visible #loading element appears after the button containing text 'Wait for it...' and an img[src='/img/ajax-loader.gif'].
      await expect(loading).toBeVisible();
      await expect(loading).toContainText('Wait for it...');
      await expect(loading.locator('img')).toHaveAttribute('src', '/img/ajax-loader.gif');

      // expect: The checkbox is still present during the wait.
      await expect(checkboxes).toHaveCount(1);

      // expect: No #message is shown.
      await expect(checkboxExample.locator('#message')).toHaveCount(0);
    });

    await test.step('Wait for the asynchronous change to complete (within ~3 seconds).', async () => {
      // expect: The checkbox input is removed from the form (zero checkbox inputs in #checkbox-example).
      await expect(checkboxes).toHaveCount(0, { timeout: 6000 });

      // expect: The button is re-enabled and now reads 'Add'.
      await expect(button).toBeEnabled({ timeout: 6000 });
      await expect(button).toHaveText('Add');

      // expect: A #message element appears with text 'It's gone!'.
      await expect(checkboxExample.locator('#message')).toHaveText("It's gone!", {
        timeout: 6000,
      });

      // expect: #loading is hidden (not visible).
      await expect(loading).toBeHidden();
    });
  });
});
