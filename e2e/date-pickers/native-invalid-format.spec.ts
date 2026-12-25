// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Malformed and impossible values are rejected by native inputs', async ({ page }) => {
    await test.step('Navigate to /date_pickers.', async () => {
      await page.goto('/date_pickers');
      await expect(page.locator('#native-result')).toHaveText('No values yet');
    });

    await test.step("Attempt to fill #date with '15/04/2026' (non-YYYY-MM-DD format).", async () => {
      await page.locator('#date').fill('15/04/2026');
      await expect(page.locator('#date')).toHaveValue('');
      await expect(page.locator('#native-result')).toHaveText('No values yet');
    });

    await test.step("Attempt to fill #time with '25:00' and #month with '2026-13'.", async () => {
      await page.locator('#time').fill('25:00');
      await page.locator('#month').fill('2026-13');
      await expect(page.locator('#time')).toHaveValue('');
      await expect(page.locator('#month')).toHaveValue('');
      await expect(page.locator('#native-result')).toHaveText('No values yet');
    });

    await test.step("Attempt to fill #date with '2026-02-30' (impossible calendar date).", async () => {
      await page.locator('#date').fill('2026-02-30');
      await expect(page.locator('#date')).toHaveValue('');
      await expect(page.locator('#native-result')).toHaveText('No values yet');
    });
  });
});
