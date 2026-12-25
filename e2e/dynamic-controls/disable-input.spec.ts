// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Disable input shows loading then disables it while preserving its value', async ({
    page,
  }) => {
    const inputExample = page.locator('#input-example');
    const button = inputExample.locator('button');
    const loading = inputExample.locator('#loading');
    const message = inputExample.locator('#message');
    const textInput = inputExample.locator('input[type="text"]');

    await test.step("Navigate to /dynamic_controls, click 'Enable' and wait until the input is enabled and the button reads 'Disable'.", async () => {
      await page.goto('/dynamic_controls');
      await button.click();

      // expect: Input is enabled and message 'It's enabled!' is visible.
      await expect(textInput).toBeEnabled({ timeout: 6000 });
      await expect(message).toHaveText("It's enabled!", { timeout: 6000 });
      await expect(button).toHaveText('Disable');
    });

    await test.step("Type 'saved text' into the input, then click 'Disable'.", async () => {
      await textInput.fill('saved text');
      await button.click();

      // expect: Immediately the button becomes disabled and still reads 'Disable'.
      await expect(button).toBeDisabled();
      await expect(button).toHaveText('Disable');

      // expect: The previous message is removed.
      await expect(message).toHaveCount(0);

      // expect: A visible #loading element appears and the input remains enabled during the wait.
      await expect(loading).toBeVisible();
      await expect(textInput).toBeEnabled();
    });

    await test.step('Wait for the disable operation to complete.', async () => {
      // expect: The text input becomes disabled again.
      await expect(textInput).toBeDisabled({ timeout: 6000 });

      // expect: The input value is still 'saved text'.
      await expect(textInput).toHaveValue('saved text');

      // expect: The button is re-enabled and reads 'Enable'.
      await expect(button).toBeEnabled({ timeout: 6000 });
      await expect(button).toHaveText('Enable');

      // expect: #message shows 'It's disabled!' and #loading is hidden.
      await expect(message).toHaveText("It's disabled!", { timeout: 6000 });
      await expect(loading).toBeHidden();
    });
  });
});
