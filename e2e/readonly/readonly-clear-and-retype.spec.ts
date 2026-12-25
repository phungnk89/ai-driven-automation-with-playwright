// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Clearing the editable text field and retyping', async ({ page }) => {
    let textfield: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
      await page.goto('/readonly');
      textfield = page.locator('#textfield');

      // expect: #textfield has value 'I am editable'.
      await expect(textfield).toHaveValue('I am editable');
    });

    await test.step('Click #textfield, select all with ControlOrMeta+A, and press Backspace.', async () => {
      await textfield.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.press('Backspace');

      // expect: #textfield value is empty ('').
      await expect(textfield).toHaveValue('');

      // expect: #textfield remains editable.
      await expect(textfield).toBeEditable();
    });

    await test.step("Type 'fresh value' into the empty field.", async () => {
      await page.keyboard.type('fresh value');

      // expect: #textfield value becomes 'fresh value'.
      await expect(textfield).toHaveValue('fresh value');
    });

    await test.step("Clear the field with fill('').", async () => {
      await textfield.fill('');

      // expect: #textfield value is empty again.
      await expect(textfield).toHaveValue('');

      // expect: Other inputs still show their initial values: #always-readonly is 'You cannot change me' and #disabled is 'I am disabled'.
      await expect(page.locator('#always-readonly')).toHaveValue('You cannot change me');
      await expect(page.locator('#disabled')).toHaveValue('I am disabled');
    });
  });
});
