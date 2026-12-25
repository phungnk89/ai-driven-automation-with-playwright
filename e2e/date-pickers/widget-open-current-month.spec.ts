// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Opening the calendar shows the current month', async ({ page }) => {
    let openCalendar: import('@playwright/test').Locator;
    let calendar: import('@playwright/test').Locator;

    await test.step('Navigate to /date_pickers without query parameters.', async () => {
      await page.goto('/date_pickers');
      const widgetDate = page.locator('#widget-date');
      openCalendar = page.locator('#open-calendar');
      calendar = page.locator('#calendar');
      await expect(widgetDate).toHaveValue('');
      await expect(widgetDate).toHaveAttribute('placeholder', 'YYYY-MM-DD');
      await expect(calendar).toBeHidden();
      await expect(openCalendar).toHaveAttribute('aria-expanded', 'false');
      await expect(openCalendar).toHaveText('Open calendar');
    });

    await test.step("Click the 'Open calendar' button.", async () => {
      await openCalendar.click();
      await expect(calendar).toBeVisible();
      await expect(openCalendar).toHaveAttribute('aria-expanded', 'true');
      await expect(openCalendar).toHaveText('Close calendar');

      const now = await page.evaluate(() => {
        const d = new Date();
        const year = d.getFullYear();
        const monthIndex = d.getMonth();
        return {
          label: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(d),
          year,
          month: String(monthIndex + 1).padStart(2, '0'),
          daysInMonth: new Date(year, monthIndex + 1, 0).getDate(),
        };
      });
      await expect(page.locator('#calendar-month')).toHaveText(now.label);
      await expect(page.locator('#calendar thead th')).toHaveText([
        'Mo',
        'Tu',
        'We',
        'Th',
        'Fr',
        'Sa',
        'Su',
      ]);

      const dayButtons = page.locator('#calendar-days button');
      await expect(dayButtons).toHaveCount(now.daysInMonth);
      const firstDate = now.year + '-' + now.month + '-01';
      const lastDate = now.year + '-' + now.month + '-' + String(now.daysInMonth).padStart(2, '0');
      await expect(dayButtons.first()).toHaveAttribute('data-date', firstDate);
      await expect(dayButtons.last()).toHaveAttribute('data-date', lastDate);
      await expect(page.locator('#calendar-days button.selected')).toHaveCount(0);
    });
  });
});
