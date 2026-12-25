// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and page state', () => {
  test('Invalid duration query parameters fall back to the default', async ({ page }) => {
    await test.step('For each query value in ["abc", "-5", "12.5", "1000abc", ""], navigate to `https://the-internet.herokuapp.com/toasts?...', async () => {
      for (const value of ['abc', '-5', '12.5', '1000abc', '']) {
        await page.goto(`/toasts?duration=${value}`);

        // expect: For every value, `#duration` value is the default "3000".
        await expect(page.locator('#duration')).toHaveValue('3000');

        // expect: `#toast-count` text is "Toasts shown: 0" and `#toasts` is empty.
        await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');
        await expect(page.locator('#toasts > *')).toHaveCount(0);
      }
    });

    await test.step('Navigate to `https://the-internet.herokuapp.com/toasts?duration=0`.', async () => {
      await page.goto('/toasts?duration=0');

      // expect: `#duration` value is "0" (digits-only values are accepted).
      await expect(page.locator('#duration')).toHaveValue('0');
    });

    await test.step('Navigate to `https://the-internet.herokuapp.com/toasts?duration=1000`.', async () => {
      await page.goto('/toasts?duration=1000');

      // expect: `#duration` value is "1000" (digits-only values other than 0 are also accepted).
      await expect(page.locator('#duration')).toHaveValue('1000');
    });
  });
});
