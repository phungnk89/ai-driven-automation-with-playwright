// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Toggle button closes the calendar without changing the value', async ({ page }) => {
    // 1. Navigate to /date_pickers and click 'Open calendar'.
    await page.goto('/date_pickers');
    const openCalendar = page.locator('#open-calendar');
    await openCalendar.click();
    await expect(page.locator('#calendar')).toBeVisible();
    await expect(openCalendar).toHaveText('Close calendar');
    await expect(openCalendar).toHaveAttribute('aria-expanded', 'true');

    // 2. Click the toggle button again ('Close calendar').
    await openCalendar.click();
    await expect(page.locator('#calendar')).toBeHidden();
    await expect(openCalendar).toHaveText('Open calendar');
    await expect(openCalendar).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#widget-date')).toHaveValue('');

    // 3. Navigate with ?month=2026-04, open the calendar, click 'Next month' (heading 'May 2026'), close via the toggle, then reopen it.
    await page.goto('/date_pickers?month=2026-04');
    await openCalendar.click();
    await expect(page.locator('#calendar-month')).toHaveText('April 2026');
    await page.locator('#next-month').click();
    await expect(page.locator('#calendar-month')).toHaveText('May 2026');
    await openCalendar.click();
    await expect(page.locator('#calendar')).toBeHidden();
    await expect(openCalendar).toHaveText('Open calendar');
    await expect(openCalendar).toHaveAttribute('aria-expanded', 'false');
    await openCalendar.click();
    await expect(page.locator('#calendar')).toBeVisible();
    await expect(page.locator('#calendar-month')).toHaveText('May 2026');
    await expect(page.locator('#widget-date')).toHaveValue('');
  });
});
