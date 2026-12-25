// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Enable input shows loading then enables the text field', async ({ page }) => {
    const inputExample = page.locator('#input-example');
    const button = inputExample.locator('button');
    const loading = inputExample.locator('#loading');
    const textInput = inputExample.locator('input[type="text"]');

    await test.step("Navigate to /dynamic_controls and click 'Enable' in #input-example.", async () => {
      await page.goto('/dynamic_controls');
      await button.click();

      // expect: Immediately the button becomes disabled and still reads 'Enable'.
      await expect(button).toBeDisabled();
      await expect(button).toHaveText('Enable');

      // expect: A visible #loading element with text 'Wait for it...' and the ajax loader image appears after the button.
      await expect(loading).toBeVisible();
      await expect(loading).toContainText('Wait for it...');
      await expect(loading.locator('img')).toHaveAttribute('src', '/img/ajax-loader.gif');

      // expect: The text input remains disabled during the wait.
      await expect(textInput).toBeDisabled();

      // expect: No #message is shown.
      await expect(inputExample.locator('#message')).toHaveCount(0);
    });

    await test.step('Wait for the enable operation to complete.', async () => {
      // expect: The text input becomes enabled.
      await expect(textInput).toBeEnabled({ timeout: 6000 });

      // expect: The button is re-enabled and reads 'Disable'.
      await expect(button).toBeEnabled({ timeout: 6000 });
      await expect(button).toHaveText('Disable');

      // expect: #message appears with text 'It's enabled!' and #loading is hidden.
      await expect(inputExample.locator('#message')).toHaveText("It's enabled!", {
        timeout: 6000,
      });
      await expect(loading).toBeHidden();
    });

    await test.step("Type 'hello world' into the enabled input.", async () => {
      await textInput.fill('hello world');

      // expect: The input accepts and displays 'hello world'.
      await expect(textInput).toHaveValue('hello world');
    });
  });
});
