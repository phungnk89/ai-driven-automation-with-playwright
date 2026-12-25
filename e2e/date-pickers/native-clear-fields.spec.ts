// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Clearing fields removes entries and restores the empty message', async ({ page }) => {
    // 1. Navigate to /date_pickers and fill Date with '2026-04-15' and Time with '14:30'.
    await page.goto('/date_pickers');
    await page.locator('#date').fill('2026-04-15');
    await page.locator('#time').fill('14:30');
    await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15, time: 14:30');

    // 2. Clear the Date input (fill with '').
    await page.locator('#date').fill('');
    await expect(page.locator('#date')).toHaveValue('');
    await expect(page.locator('#native-result')).toHaveText('time: 14:30');

    // 3. Clear the Time input (fill with '').
    await page.locator('#time').fill('');
    await expect(page.locator('#time')).toHaveValue('');
    await expect(page.locator('#native-result')).toHaveText('No values yet');
  });
});
