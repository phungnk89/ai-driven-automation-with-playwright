// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Reload resets checkbox-driven state and values', async ({ page }) => {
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

    await test.step('Check #checkbox and fill #textfield if possible, then verify the locked state.', async () => {
      await checkbox.check();
      let fillFailed = false;
      try {
        await textfield.fill('attempted edit', { timeout: 1500 });
      } catch {
        fillFailed = true;
      }
      expect(fillFailed).toBe(true);

      // expect: #checkbox is checked, #textfield has value 'You cannot change me' and the readonly attribute.
      await expect(checkbox).toBeChecked();
      await expect(textfield).toHaveValue('You cannot change me');
      await expect(textfield).toHaveAttribute('readonly', '');
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: #checkbox is unchecked again.
      await expect(checkbox).not.toBeChecked();

      // expect: #textfield value is 'I am editable', has no readonly attribute, and is editable.
      await expect(textfield).toHaveValue('I am editable');
      expect(await textfield.evaluate((el) => el.hasAttribute('readonly'))).toBe(false);
      await expect(textfield).toBeEditable();

      // expect: #always-readonly value is 'You cannot change me' and it still has the readonly attribute.
      const alwaysReadonly = page.locator('#always-readonly');
      await expect(alwaysReadonly).toHaveValue('You cannot change me');
      await expect(alwaysReadonly).toHaveAttribute('readonly', '');

      // expect: #disabled value is 'I am disabled' and it is still disabled.
      const disabled = page.locator('#disabled');
      await expect(disabled).toHaveValue('I am disabled');
      await expect(disabled).toBeDisabled();
    });
  });
});
