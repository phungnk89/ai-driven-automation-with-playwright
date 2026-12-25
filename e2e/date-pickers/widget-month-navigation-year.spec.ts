// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Month navigation crosses year boundaries', async ({ page }) => {
    let dayButtons: import('@playwright/test').Locator;

    await test.step('Navigate to /date_pickers?month=2026-12 and open the calendar.', async () => {
      await page.goto('/date_pickers?month=2026-12');
      await page.locator('#open-calendar').click();
      await expect(page.locator('#calendar-month')).toHaveText('December 2026');
    });

    await test.step("Click the 'Next month' button (#next-month).", async () => {
      await page.locator('#next-month').click();
      dayButtons = page.locator('#calendar-days button');
      await expect(page.locator('#calendar-month')).toHaveText('January 2027');
      await expect(dayButtons).toHaveCount(31);
      await expect(dayButtons.first()).toHaveAttribute('data-date', '2027-01-01');
      await expect(dayButtons.last()).toHaveAttribute('data-date', '2027-01-31');
      await expect(page.locator('#calendar')).toBeVisible();
      await expect(page.locator('#open-calendar')).toHaveText('Close calendar');
    });

    await test.step("Navigate to /date_pickers?month=2026-01, open the calendar and click 'Previous month' (#previous-month).", async () => {
      await page.goto('/date_pickers?month=2026-01');
      await page.locator('#open-calendar').click();
      await expect(page.locator('#calendar-month')).toHaveText('January 2026');
      await page.locator('#previous-month').click();
      await expect(page.locator('#calendar-month')).toHaveText('December 2025');
      await expect(dayButtons).toHaveCount(31);
      await expect(dayButtons.first()).toHaveAttribute('data-date', '2025-12-01');
      await expect(dayButtons.last()).toHaveAttribute('data-date', '2025-12-31');
    });
  });
});
