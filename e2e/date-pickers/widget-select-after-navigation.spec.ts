// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Selecting a date after navigating to another month', async ({ page }) => {
    await test.step('Navigate to /date_pickers?month=2026-04 and open the calendar.', async () => {
      await page.goto('/date_pickers?month=2026-04');
      await page.locator('#open-calendar').click();
      await expect(page.locator('#calendar-month')).toHaveText('April 2026');
    });

    await test.step("Click 'Next month' twice, then click the day button with data-date='2026-06-15'.", async () => {
      await page.locator('#next-month').click();
      await expect(page.locator('#calendar-month')).toHaveText('May 2026');
      await page.locator('#next-month').click();
      await expect(page.locator('#calendar-month')).toHaveText('June 2026');
      await page.locator('#calendar-days button[data-date="2026-06-15"]').click();
      await expect(page.locator('#widget-date')).toHaveValue('2026-06-15');
      await expect(page.locator('#calendar')).toBeHidden();
      await expect(page.locator('#open-calendar')).toHaveText('Open calendar');
      await expect(page.locator('#open-calendar')).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('Reopen the calendar.', async () => {
      await page.locator('#open-calendar').click();
      await expect(page.locator('#calendar-month')).toHaveText('June 2026');
      const selected = page.locator('#calendar-days button.selected');
      await expect(selected).toHaveCount(1);
      await expect(selected).toHaveAttribute('data-date', '2026-06-15');
    });
  });
});
