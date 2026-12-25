// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Repeated enable/disable cycles preserve the typed value', async ({ page }) => {
    const inputExample = page.locator('#input-example');
    const button = inputExample.locator('button');
    const message = inputExample.locator('#message');
    const textInput = inputExample.locator('input[type="text"]');

    await test.step("Navigate to /dynamic_controls, enable the input, wait for completion, type 'persist me', disable the input and wait f...", async () => {
      await page.goto('/dynamic_controls');
      await button.click();
      await expect(textInput).toBeEnabled({ timeout: 6000 });
      await textInput.fill('persist me');
      await button.click();

      // expect: Input is disabled with value 'persist me'.
      await expect(textInput).toBeDisabled({ timeout: 6000 });
      await expect(textInput).toHaveValue('persist me');

      // expect: Button reads 'Enable' and message is 'It's disabled!'.
      await expect(button).toHaveText('Enable', { timeout: 6000 });
      await expect(message).toHaveText("It's disabled!", { timeout: 6000 });
    });

    await test.step("Click 'Enable' again and wait for completion.", async () => {
      await button.click();

      // expect: Input is enabled and still contains 'persist me'.
      await expect(textInput).toBeEnabled({ timeout: 6000 });
      await expect(textInput).toHaveValue('persist me');

      // expect: Button reads 'Disable' and message is 'It's enabled!'.
      await expect(button).toHaveText('Disable', { timeout: 6000 });
      await expect(message).toHaveText("It's enabled!", { timeout: 6000 });
    });

    await test.step("Click 'Disable' again and wait for completion.", async () => {
      await button.click();

      // expect: Input is disabled and still contains 'persist me'.
      await expect(textInput).toBeDisabled({ timeout: 6000 });
      await expect(textInput).toHaveValue('persist me');

      // expect: Button reads 'Enable' and message is 'It's disabled!'.
      await expect(button).toHaveText('Enable', { timeout: 6000 });
      await expect(message).toHaveText("It's disabled!", { timeout: 6000 });
    });
  });
});
