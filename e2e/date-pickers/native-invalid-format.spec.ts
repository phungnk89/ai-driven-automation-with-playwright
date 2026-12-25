// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Malformed and impossible values are rejected by native inputs', async ({ page }) => {
    // 1. Navigate to /date_pickers.
    await page.goto('/date_pickers');
    await expect(page.locator('#native-result')).toHaveText('No values yet');

    // 2. Attempt to fill #date with '15/04/2026' (non-YYYY-MM-DD format).
    await page.locator('#date').fill('15/04/2026');
    await expect(page.locator('#date')).toHaveValue('');
    await expect(page.locator('#native-result')).toHaveText('No values yet');

    // 3. Attempt to fill #time with '25:00' and #month with '2026-13'.
    await page.locator('#time').fill('25:00');
    await page.locator('#month').fill('2026-13');
    await expect(page.locator('#time')).toHaveValue('');
    await expect(page.locator('#month')).toHaveValue('');
    await expect(page.locator('#native-result')).toHaveText('No values yet');

    // 4. Attempt to fill #date with '2026-02-30' (impossible calendar date).
    await page.locator('#date').fill('2026-02-30');
    await expect(page.locator('#date')).toHaveValue('');
    await expect(page.locator('#native-result')).toHaveText('No values yet');
  });
});
