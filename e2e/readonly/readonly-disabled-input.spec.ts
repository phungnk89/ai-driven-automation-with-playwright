// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Disabled field cannot be focused, edited, or tabbed to', async ({ page }) => {
    let disabled: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
      await page.goto('/readonly');
      disabled = page.locator('#disabled');

      // expect: #disabled has value 'I am disabled', is disabled, is not read-only (readOnly false), and is not editable.
      await expect(disabled).toHaveValue('I am disabled');
      await expect(disabled).toBeDisabled();
      expect(await disabled.evaluate((el) => (el as HTMLInputElement).readOnly)).toBe(false);
      await expect(disabled).not.toBeEditable();
    });

    await test.step("Attempt to click #disabled with { force: true } and then type 'XYZ'.", async () => {
      // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
      await disabled.click({ force: true });
      await page.keyboard.type('XYZ');

      // expect: #disabled does not receive focus (document.activeElement is not the input).
      expect(
        await page.evaluate(() => document.activeElement === document.getElementById('disabled')),
      ).toBe(false);

      // expect: #disabled value remains 'I am disabled'.
      await expect(disabled).toHaveValue('I am disabled');
    });

    await test.step('Focus #textfield and press Tab.', async () => {
      await page.locator('#textfield').focus();
      await page.keyboard.press('Tab');

      // expect: Focus moves to #always-readonly; #disabled is skipped in the Tab order.
      await expect(page.locator('#always-readonly')).toBeFocused();
      await expect(disabled).not.toBeFocused();
    });

    await test.step('Verify the disabled field\'s label text is present via label[for="disabled"].', async () => {
      // expect: Label text is 'Disabled (not the same as read-only)'.
      await expect(page.locator('label[for="disabled"]')).toHaveText(
        'Disabled (not the same as read-only)',
      );
    });
  });
});
