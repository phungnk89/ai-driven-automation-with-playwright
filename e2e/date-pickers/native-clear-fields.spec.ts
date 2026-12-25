// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Clearing fields removes entries and restores the empty message', async ({ page }) => {
    await test.step("Navigate to /date_pickers and fill Date with '2026-04-15' and Time with '14:30'.", async () => {
      await page.goto('/date_pickers');
      await page.locator('#date').fill('2026-04-15');
      await page.locator('#time').fill('14:30');
      await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15, time: 14:30');
    });

    await test.step("Clear the Date input (fill with '').", async () => {
      await page.locator('#date').fill('');
      await expect(page.locator('#date')).toHaveValue('');
      await expect(page.locator('#native-result')).toHaveText('time: 14:30');
    });

    await test.step("Clear the Time input (fill with '').", async () => {
      await page.locator('#time').fill('');
      await expect(page.locator('#time')).toHaveValue('');
      await expect(page.locator('#native-result')).toHaveText('No values yet');
    });
  });
});
