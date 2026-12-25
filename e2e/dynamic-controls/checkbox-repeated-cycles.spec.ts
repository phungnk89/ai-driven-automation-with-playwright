// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Checkbox state is not preserved and repeated cycles keep working', async ({ page }) => {
    const checkboxExample = page.locator('#checkbox-example');
    const button = checkboxExample.locator('button');
    const checkboxes = checkboxExample.locator('input[type="checkbox"]');
    const message = checkboxExample.locator('#message');

    await test.step("Navigate to /dynamic_controls, check the checkbox, then click 'Remove' and wait for completion.", async () => {
      await page.goto('/dynamic_controls');
      await checkboxes.first().check();
      await expect(checkboxes.first()).toBeChecked();
      await button.click();

      // expect: No checkbox input remains and button reads 'Add' with message 'It's gone!'.
      await expect(checkboxes).toHaveCount(0, { timeout: 6000 });
      await expect(button).toHaveText('Add', { timeout: 6000 });
      await expect(message).toHaveText("It's gone!", { timeout: 6000 });
    });

    await test.step("Click 'Add' and wait for completion.", async () => {
      await button.click();

      // expect: Exactly one checkbox input is present and it is unchecked (the previously checked state was lost).
      await expect(checkboxes).toHaveCount(1, { timeout: 6000 });
      await expect(checkboxes.first()).not.toBeChecked();

      // expect: Button reads 'Remove' with message 'It's back!'.
      await expect(button).toHaveText('Remove', { timeout: 6000 });
      await expect(message).toHaveText("It's back!", { timeout: 6000 });
    });

    await test.step('Repeat the Remove then Add cycle once more, waiting for each operation to complete.', async () => {
      await button.click();

      // expect: After Remove: zero checkbox inputs in #checkbox-example, button reads 'Add', message 'It's gone!' (orphan 'A checkbox' text may remain; do not assert its absence).
      await expect(checkboxes).toHaveCount(0, { timeout: 6000 });
      await expect(button).toHaveText('Add', { timeout: 6000 });
      await expect(message).toHaveText("It's gone!", { timeout: 6000 });

      await button.click();

      // expect: After Add: exactly one unchecked checkbox input, button reads 'Remove', message 'It's back!'.
      await expect(checkboxes).toHaveCount(1, { timeout: 6000 });
      await expect(checkboxes.first()).not.toBeChecked();
      await expect(button).toHaveText('Remove', { timeout: 6000 });
      await expect(message).toHaveText("It's back!", { timeout: 6000 });
    });
  });
});
