// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Checking the checkbox makes the text field read-only', async ({ page }) => {
    let checkbox: import('@playwright/test').Locator;
    let textfield: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
      await page.goto('/readonly');
      checkbox = page.locator('#checkbox');
      textfield = page.locator('#textfield');

      // expect: #checkbox is unchecked and #textfield is editable with value 'I am editable'.
      await expect(checkbox).not.toBeChecked();
      await expect(textfield).toBeEditable();
      await expect(textfield).toHaveValue('I am editable');
    });

    await test.step('Check #checkbox.', async () => {
      await checkbox.check();

      // expect: #checkbox is checked.
      await expect(checkbox).toBeChecked();

      // expect: #textfield value becomes 'You cannot change me'.
      await expect(textfield).toHaveValue('You cannot change me');

      // expect: #textfield has the readonly attribute and is no longer editable.
      await expect(textfield).toHaveAttribute('readonly', '');
      await expect(textfield).not.toBeEditable();

      // expect: #always-readonly value remains 'You cannot change me' and #disabled value remains 'I am disabled'.
      await expect(page.locator('#always-readonly')).toHaveValue('You cannot change me');
      await expect(page.locator('#disabled')).toHaveValue('I am disabled');
    });

    await test.step("Click #textfield, type 'XYZ', and press Backspace.", async () => {
      await textfield.click();
      await page.keyboard.type('XYZ');
      await page.keyboard.press('Backspace');

      // expect: #textfield value remains 'You cannot change me'.
      await expect(textfield).toHaveValue('You cannot change me');

      // expect: #textfield still has the readonly attribute.
      await expect(textfield).toHaveAttribute('readonly', '');
    });
  });
});
