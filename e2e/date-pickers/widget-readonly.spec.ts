// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Appointment field is read-only and rejects direct typing', async ({ page }) => {
    let widgetDate: import('@playwright/test').Locator;

    await test.step('Navigate to /date_pickers.', async () => {
      await page.goto('/date_pickers');
      widgetDate = page.locator('#widget-date');
      await expect(widgetDate).toHaveAttribute('readonly', '');
    });

    await test.step("Click #widget-date and type '2026-05-05' with the keyboard.", async () => {
      await widgetDate.click();
      await page.keyboard.type('2026-05-05');
      await expect(widgetDate).toHaveValue('');
      await expect(page.locator('#calendar')).toBeHidden();
    });

    await test.step("Open the calendar and select a day in the current month, then click #widget-date and type '2027-01-01'.", async () => {
      const selectedDate = await page.evaluate(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        return year + '-' + month + '-24';
      });
      await page.locator('#open-calendar').click();
      await page.locator('#calendar-days button[data-date="' + selectedDate + '"]').click();
      await expect(widgetDate).toHaveValue(selectedDate);
      await expect(page.locator('#calendar')).toBeHidden();

      await widgetDate.click();
      await page.keyboard.type('2027-01-01');
      await expect(widgetDate).toHaveValue(selectedDate);
    });
  });
});
