// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Entering a valid date updates the summary', async ({ page }) => {
    await test.step('Navigate to /date_pickers.', async () => {
      await page.goto('/date_pickers');
      await expect(page.locator('#native-result')).toHaveText('No values yet');
    });

    await test.step("Fill the Date input (#date) with '2026-04-15'.", async () => {
      const date = page.locator('#date');
      await date.fill('2026-04-15');
      await expect(date).toHaveValue('2026-04-15');
      await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15');
    });

    await test.step('Verify no navigation or form submission occurs.', async () => {
      await expect(page).toHaveURL('/date_pickers');
      await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15');
    });
  });
});
