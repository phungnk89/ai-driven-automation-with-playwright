// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Out-of-range dates fail constraint validation', async ({ page }) => {
    let date: import('@playwright/test').Locator;

    await test.step("Navigate to /date_pickers and fill Date with '1999-12-31' (one day below min).", async () => {
      await page.goto('/date_pickers');
      date = page.locator('#date');
      await date.fill('1999-12-31');
      await expect(date).toHaveValue('1999-12-31');
      const under = await date.evaluate((el) => {
        const input = el as HTMLInputElement;
        return {
          valid: input.validity.valid,
          rangeUnderflow: input.validity.rangeUnderflow,
          validationMessage: input.validationMessage,
        };
      });
      expect(under.valid).toBe(false);
      expect(under.rangeUnderflow).toBe(true);
      expect(under.validationMessage).not.toBe('');
      await expect(page.locator('#native-result')).toHaveText('date: 1999-12-31');
    });

    await test.step("Fill Date with '2100-01-01' (one day above max).", async () => {
      await date.fill('2100-01-01');
      await expect(date).toHaveValue('2100-01-01');
      const over = await date.evaluate((el) => {
        const input = el as HTMLInputElement;
        return { valid: input.validity.valid, rangeOverflow: input.validity.rangeOverflow };
      });
      expect(over.valid).toBe(false);
      expect(over.rangeOverflow).toBe(true);
      await expect(page.locator('#native-result')).toHaveText('date: 2100-01-01');
    });

    await test.step("Fill Date with '2000-01-01'.", async () => {
      await date.fill('2000-01-01');
      const valid = await date.evaluate((el) => (el as HTMLInputElement).validity.valid);
      expect(valid).toBe(true);
      await expect(page.locator('#native-result')).toHaveText('date: 2000-01-01');
    });
  });
});
