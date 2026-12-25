// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('February grid handles leap years correctly', async ({ page }) => {
    let dayButtons: import('@playwright/test').Locator;

    await test.step('Navigate to /date_pickers?month=2024-02 and open the calendar.', async () => {
      await page.goto('/date_pickers?month=2024-02');
      await page.locator('#open-calendar').click();
      dayButtons = page.locator('#calendar-days button');
      await expect(page.locator('#calendar-month')).toHaveText('February 2024');
      await expect(dayButtons).toHaveCount(29);
      await expect(dayButtons.first()).toHaveAttribute('data-date', '2024-02-01');
      await expect(dayButtons.last()).toHaveAttribute('data-date', '2024-02-29');
    });

    await test.step("Click day '29' (data-date='2024-02-29').", async () => {
      await page.locator('#calendar-days button[data-date="2024-02-29"]').click();
      await expect(page.locator('#widget-date')).toHaveValue('2024-02-29');
    });

    await test.step('Navigate to /date_pickers?month=2023-02 and open the calendar.', async () => {
      await page.goto('/date_pickers?month=2023-02');
      await page.locator('#open-calendar').click();
      await expect(page.locator('#calendar-month')).toHaveText('February 2023');
      await expect(dayButtons).toHaveCount(28);
      await expect(dayButtons.first()).toHaveAttribute('data-date', '2023-02-01');
      await expect(dayButtons.last()).toHaveAttribute('data-date', '2023-02-28');
      await expect(page.locator('#calendar-days button[data-date="2023-02-29"]')).toHaveCount(0);
    });
  });
});
