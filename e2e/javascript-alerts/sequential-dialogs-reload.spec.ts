// spec: specs/javascript-alerts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Sequential dialogs, overwriting and default handling', () => {
  test('Sequential dialogs overwrite the result and reload clears it', async ({ page }) => {
    let result: import('@playwright/test').Locator;
    let handledTypes: string[];

    await test.step("Navigate to /javascript_alerts and register a persistent `page.on('dialog', ...)` handler that accepts alerts, dismis...", async () => {
      await page.goto('/javascript_alerts');
      result = page.locator('#result');
      handledTypes = [];
      page.on('dialog', async (dialog) => {
        handledTypes.push(dialog.type());
        if (dialog.type() === 'alert') {
          await dialog.accept();
        } else if (dialog.type() === 'confirm') {
          await dialog.dismiss();
        } else {
          await dialog.accept('42');
        }
      });

      // expect: `#result` is initially empty.
      await expect(result).toHaveText('');
    });

    await test.step("Click 'Click for JS Alert'.", async () => {
      await page.getByRole('button', { name: 'Click for JS Alert' }).click();

      // expect: `#result` text is 'You successfully clicked an alert'.
      await expect(result).toHaveText('You successfully clicked an alert');
    });

    await test.step("Click 'Click for JS Confirm'.", async () => {
      await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

      // expect: `#result` text is overwritten to 'You clicked: Cancel'.
      await expect(result).toHaveText('You clicked: Cancel');
    });

    await test.step("Click 'Click for JS Prompt'.", async () => {
      await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

      // expect: `#result` text is overwritten to 'You entered: 42'.
      await expect(result).toHaveText('You entered: 42');
      expect(handledTypes).toEqual(['alert', 'confirm', 'prompt']);
    });

    await test.step('Reload the page (`page.reload()`).', async () => {
      await page.reload();

      // expect: `#result` text is '' and innerHTML is ''.
      await expect(result).toHaveText('');
      expect(await result.evaluate((el) => el.innerHTML)).toBe('');

      // expect: All three buttons are still visible and enabled.
      for (const name of ['Click for JS Alert', 'Click for JS Confirm', 'Click for JS Prompt']) {
        const button = page.getByRole('button', { name });
        await expect(button).toBeVisible();
        await expect(button).toBeEnabled();
      }
    });
  });
});
