// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Reloading the page resets both forms', async ({ page }) => {
    const checkboxExample = page.locator('#checkbox-example');
    const checkboxButton = checkboxExample.locator('button');
    const checkboxMessage = checkboxExample.locator('#message');
    const checkboxes = checkboxExample.locator('input[type="checkbox"]');
    const inputExample = page.locator('#input-example');
    const inputButton = inputExample.locator('button');
    const inputMessage = inputExample.locator('#message');
    const textInput = inputExample.locator('input[type="text"]');

    await test.step("Navigate to /dynamic_controls, remove the checkbox and wait for 'It's gone!', then enable the input, wait for 'It's e...", async () => {
      await page.goto('/dynamic_controls');
      await checkboxButton.click();
      await expect(checkboxMessage).toHaveText("It's gone!", { timeout: 6000 });

      // expect: Checkbox is absent with button 'Add' and message 'It's gone!'.
      await expect(checkboxes).toHaveCount(0);
      await expect(checkboxButton).toHaveText('Add');
      await expect(checkboxMessage).toHaveText("It's gone!");

      await inputButton.click();
      await expect(inputMessage).toHaveText("It's enabled!", { timeout: 6000 });
      await expect(textInput).toBeEnabled({ timeout: 6000 });
      await textInput.fill('temporary');

      // expect: Input is enabled with value 'temporary', button 'Disable' and message 'It's enabled!'.
      await expect(textInput).toBeEnabled();
      await expect(textInput).toHaveValue('temporary');
      await expect(inputButton).toHaveText('Disable');
      await expect(inputMessage).toHaveText("It's enabled!");
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();

      // expect: Checkbox input is present again, unchecked, with text 'A checkbox' and button 'Remove'.
      await expect(checkboxes).toHaveCount(1);
      await expect(checkboxes.first()).not.toBeChecked();
      await expect(checkboxExample.getByText('A checkbox')).toBeVisible();
      await expect(checkboxButton).toHaveText('Remove');

      // expect: Input is empty, disabled, with button 'Enable'.
      await expect(textInput).toHaveValue('');
      await expect(textInput).toBeDisabled();
      await expect(inputButton).toHaveText('Enable');

      // expect: No #message is present and no #loading element is visible in either form.
      await expect(page.locator('#message')).toHaveCount(0);
      await expect(page.locator('#loading:visible')).toHaveCount(0);
    });
  });
});
