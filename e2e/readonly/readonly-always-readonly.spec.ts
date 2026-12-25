// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Always read-only field rejects edits while remaining focusable', async ({ page }) => {
    let alwaysReadonly: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
      await page.goto('/readonly');
      alwaysReadonly = page.locator('#always-readonly');

      // expect: #always-readonly has value 'You cannot change me', the readonly attribute, is enabled, and is not editable.
      await expect(alwaysReadonly).toHaveValue('You cannot change me');
      await expect(alwaysReadonly).toHaveAttribute('readonly', '');
      await expect(alwaysReadonly).toBeEnabled();
      await expect(alwaysReadonly).not.toBeEditable();
    });

    await test.step('Click #always-readonly.', async () => {
      await alwaysReadonly.click();

      // expect: #always-readonly receives focus (document.activeElement is the input).
      await expect(alwaysReadonly).toBeFocused();
      expect(
        await page.evaluate(
          () => document.activeElement === document.getElementById('always-readonly'),
        ),
      ).toBe(true);
    });

    await test.step("Type 'XYZ', press Backspace, select all with ControlOrMeta+A, and type 'Z'.", async () => {
      await page.keyboard.type('XYZ');

      // expect: #always-readonly value remains 'You cannot change me' after every keypress.
      await expect(alwaysReadonly).toHaveValue('You cannot change me');

      await page.keyboard.press('Backspace');
      await expect(alwaysReadonly).toHaveValue('You cannot change me');

      await page.keyboard.press('ControlOrMeta+A');
      await expect(alwaysReadonly).toHaveValue('You cannot change me');

      await page.keyboard.type('Z');
      await expect(alwaysReadonly).toHaveValue('You cannot change me');

      // expect: The input remains enabled and read-only.
      await expect(alwaysReadonly).toBeEnabled();
      await expect(alwaysReadonly).toHaveAttribute('readonly', '');
    });

    await test.step("Verify the label association by clicking the 'Always read-only' label.", async () => {
      await page.locator('label[for="always-readonly"]').click();

      // expect: #always-readonly receives focus from the label click.
      await expect(alwaysReadonly).toBeFocused();
    });
  });
});
