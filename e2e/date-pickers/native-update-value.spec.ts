// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Updating a value replaces its summary entry', async ({ page }) => {
    // 1. Navigate to /date_pickers and fill Date with '2026-04-15'.
    await page.goto('/date_pickers');
    await page.locator('#date').fill('2026-04-15');
    await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15');

    // 2. Fill Date with '2027-12-31'.
    await page.locator('#date').fill('2027-12-31');
    await expect(page.locator('#date')).toHaveValue('2027-12-31');
    await expect(page.locator('#native-result')).toHaveText('date: 2027-12-31');

    // 3. Fill Time with '08:05', then change Time to '23:59'.
    await page.locator('#time').fill('08:05');
    await expect(page.locator('#native-result')).toHaveText('date: 2027-12-31, time: 08:05');
    await page.locator('#time').fill('23:59');
    await expect(page.locator('#native-result')).toHaveText('date: 2027-12-31, time: 23:59');
  });
});
