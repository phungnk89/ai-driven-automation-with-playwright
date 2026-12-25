// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Buttons are disabled during the wait and ignore repeated clicks', async ({ page }) => {
    const checkboxExample = page.locator('#checkbox-example');
    const checkboxButton = checkboxExample.locator('button');
    const checkboxLoading = checkboxExample.locator('#loading');
    const inputExample = page.locator('#input-example');
    const inputButton = inputExample.locator('button');
    const textInput = inputExample.locator('input[type="text"]');

    await test.step("Navigate to /dynamic_controls and click 'Remove' in #checkbox-example.", async () => {
      await page.goto('/dynamic_controls');
      await checkboxButton.click();

      // expect: The button is disabled immediately after the click.
      await expect(checkboxButton).toBeDisabled();

      // expect: The visible #loading element appears exactly once.
      await expect(checkboxLoading).toBeVisible();
      await expect(checkboxExample.locator('#loading')).toHaveCount(1);
    });

    await test.step('Attempt to activate the disabled button again immediately (for example via a forced click or keyboard Enter) while th...', async () => {
      // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
      await checkboxButton.click({ force: true });

      // expect: The button remains disabled and the form shows only one #loading element.
      await expect(checkboxButton).toBeDisabled();
      await expect(checkboxExample.locator('#loading')).toHaveCount(1);

      // expect: No additional message or duplicate loading indicator is added.
      await expect(checkboxExample.locator('#message')).toHaveCount(0);
    });

    await test.step('Wait for completion, then verify the final state.', async () => {
      // expect: Checkbox is removed, button reads 'Add' and is enabled, message is 'It's gone!' (only one cycle was performed).
      await expect(checkboxButton).toHaveText('Add', { timeout: 6000 });
      await expect(checkboxButton).toBeEnabled();
      await expect(checkboxExample.locator('input[type="checkbox"]')).toHaveCount(0);
      await expect(checkboxExample.locator('#message')).toHaveText("It's gone!", {
        timeout: 6000,
      });
      await expect(checkboxExample.locator('#loading')).toHaveCount(1);
    });

    await test.step("Click 'Enable' in #input-example and immediately check the button.", async () => {
      await inputButton.click();

      // expect: The 'Enable' button is disabled during the wait and the input stays disabled until the operation completes.
      await expect(inputButton).toBeDisabled();
      await expect(textInput).toBeDisabled();
    });
  });
});
