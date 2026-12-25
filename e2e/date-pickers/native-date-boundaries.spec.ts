// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Date boundary values at min and max are accepted as valid', async ({ page }) => {
    let date: import('@playwright/test').Locator;

    await test.step("Navigate to /date_pickers and fill Date with '2000-01-01' (the min attribute).", async () => {
      await page.goto('/date_pickers');
      date = page.locator('#date');
      await date.fill('2000-01-01');
      await expect(date).toHaveValue('2000-01-01');
      const minValidity = await date.evaluate((el) => {
        const input = el as HTMLInputElement;
        return { valid: input.validity.valid, rangeUnderflow: input.validity.rangeUnderflow };
      });
      expect(minValidity.valid).toBe(true);
      expect(minValidity.rangeUnderflow).toBe(false);
      await expect(page.locator('#native-result')).toHaveText('date: 2000-01-01');
    });

    await test.step("Fill Date with '2099-12-31' (the max attribute).", async () => {
      await date.fill('2099-12-31');
      await expect(date).toHaveValue('2099-12-31');
      const maxValidity = await date.evaluate((el) => {
        const input = el as HTMLInputElement;
        return { valid: input.validity.valid, rangeOverflow: input.validity.rangeOverflow };
      });
      expect(maxValidity.valid).toBe(true);
      expect(maxValidity.rangeOverflow).toBe(false);
      await expect(page.locator('#native-result')).toHaveText('date: 2099-12-31');
    });
  });
});
