// spec: specs/javascript-alerts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Page state, alert and confirm', () => {
  test('JS Confirm accepted returns Ok', async ({ page }) => {
    let result: import('@playwright/test').Locator;
    let dialogCount: 0;
    let dialogInfo: { type: string; message: string; defaultValue: string } | undefined;

    await test.step("Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.accept()`.", async () => {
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

    await test.step("Click the 'Click for JS Confirm' button.", async () => {
      await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

      // expect: Exactly one dialog fires with type 'confirm', message 'I am a JS Confirm' and defaultValue ''.
      expect(dialogCount).toBe(1);
      expect(dialogInfo).toEqual({
        type: 'confirm',
        message: 'I am a JS Confirm',
        defaultValue: '',
      });

      // expect: `#result` text becomes exactly 'You clicked: Ok'.
      await expect(result).toHaveText('You clicked: Ok');

      // expect: Page URL stays /javascript_alerts.
      expect(page.url()).toBe(fullUrl('/javascript_alerts'));
    });
  });
});
