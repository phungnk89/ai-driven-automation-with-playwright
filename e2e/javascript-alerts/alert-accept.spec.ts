// spec: specs/javascript-alerts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Page state, alert and confirm', () => {
  test('JS Alert shows its message and logs success on accept', async ({ page }) => {
    let result: import('@playwright/test').Locator;
    let dialogCount: 0;
    let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

    await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record dialog properties and call `dialog.a...", async () => {
      await page.goto('/javascript_alerts');
      result = page.locator('#result');
      dialogCount = 0;
      dialogInfo = undefined;
      page.once('dialog', async (dialog) => {
        dialogCount++;
        dialogInfo = {
          type: dialog.type(),
          message: dialog.message(),
          defaultValue: dialog.defaultValue(),
        };
        await dialog.accept();
      });

      // expect: `#result` is initially empty.
      await expect(result).toHaveText('');
    });

    await test.step("Click the 'Click for JS Alert' button.", async () => {
      await page.getByRole('button', { name: 'Click for JS Alert' }).click();

      // expect: Exactly one dialog fires.
      expect(dialogCount).toBe(1);

      // expect: dialog.type() is 'alert'.
      expect(dialogInfo?.type).toBe('alert');

      // expect: dialog.message() is 'I am a JS Alert'.
      expect(dialogInfo?.message).toBe('I am a JS Alert');

      // expect: dialog.defaultValue() is ''.
      expect(dialogInfo?.defaultValue).toBe('');

      // expect: `#result` text becomes exactly 'You successfully clicked an alert'.
      await expect(result).toHaveText('You successfully clicked an alert');

      // expect: Page URL stays https://the-internet.herokuapp.com/javascript_alerts.
      expect(page.url()).toBe(fullUrl('/javascript_alerts'));
    });
  });
});
