// spec: specs/javascript-alerts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Sequential dialogs, overwriting and default handling', () => {
  test('Without a dialog listener Playwright auto-dismisses each dialog', async ({ page }) => {
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to /javascript_alerts without registering any `dialog` listener.', async () => {
      await page.goto('/javascript_alerts');
      result = page.locator('#result');

      // expect: `#result` is initially empty.
      await expect(result).toHaveText('');
    });

    await test.step("Click 'Click for JS Alert' and wait for the click to resolve.", async () => {
      await page.getByRole('button', { name: 'Click for JS Alert' }).click();

      // expect: The click resolves without hanging (Playwright auto-dismisses the dialog).
      // expect: `#result` text becomes 'You successfully clicked an alert' (alert result text is the same on dismiss).
      await expect(result).toHaveText('You successfully clicked an alert');
    });

    await test.step("Click 'Click for JS Confirm'.", async () => {
      await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

      // expect: The click resolves and `#result` text becomes 'You clicked: Cancel' (auto-dismiss treated as Cancel).
      await expect(result).toHaveText('You clicked: Cancel');
    });

    await test.step("Click 'Click for JS Prompt'.", async () => {
      await page.getByRole('button', { name: 'Click for JS Prompt' }).click();

      // expect: The click resolves and `#result` text becomes 'You entered: null' (auto-dismiss returns null).
      await expect(result).toHaveText('You entered: null');

      // expect: Page URL stays /javascript_alerts and all three buttons remain clickable.
      expect(page.url()).toBe(fullUrl('/javascript_alerts'));
      for (const name of ['Click for JS Alert', 'Click for JS Confirm', 'Click for JS Prompt']) {
        const button = page.getByRole('button', { name });
        await expect(button).toBeVisible();
        await expect(button).toBeEnabled();
      }
    });
  });
});
