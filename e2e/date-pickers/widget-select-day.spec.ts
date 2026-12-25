// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Selecting a day fills the appointment field and closes the calendar', async ({ page }) => {
    // 1. Navigate to /date_pickers?month=2026-02 and open the calendar.
    await page.goto('/date_pickers?month=2026-02');
    await page.locator('#open-calendar').click();
    await expect(page.locator('#calendar-month')).toHaveText('February 2026');

    // 2. Click the day button with text '5' (data-date='2026-02-05').
    const dayFive = page.locator('#calendar-days button[data-date="2026-02-05"]');
    await expect(dayFive).toHaveText('5');
    await dayFive.click();
    await expect(page.locator('#widget-date')).toHaveValue('2026-02-05');
    await expect(page.locator('#calendar')).toBeHidden();
    await expect(page.locator('#open-calendar')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#open-calendar')).toHaveText('Open calendar');
    await expect(page.locator('#native-result')).toHaveText('No values yet');

    // 3. Open the calendar again.
    await page.locator('#open-calendar').click();
    await expect(page.locator('#calendar-month')).toHaveText('February 2026');
    const selected = page.locator('#calendar-days button.selected');
    await expect(selected).toHaveCount(1);
    await expect(selected).toHaveAttribute('data-date', '2026-02-05');
    await expect(
      page.locator('#calendar-days button:not([data-date="2026-02-05"]).selected'),
    ).toHaveCount(0);
  });
});
