// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Calendar widget supports keyboard activation of day buttons', async ({ page }) => {
    let openCalendar: import('@playwright/test').Locator;

    await test.step("Navigate to /date_pickers?month=2026-04, focus the 'Open calendar' button and press Enter.", async () => {
      await page.goto('/date_pickers?month=2026-04');
      openCalendar = page.locator('#open-calendar');
      await openCalendar.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#calendar')).toBeVisible();
      await expect(page.locator('#calendar-month')).toHaveText('April 2026');
    });

    await test.step('Focus the day button for 2026-04-20 and press Enter.', async () => {
      const day = page.locator('#calendar-days button[data-date="2026-04-20"]');
      await day.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#widget-date')).toHaveValue('2026-04-20');
      await expect(page.locator('#calendar')).toBeHidden();
      await expect(openCalendar).toHaveText('Open calendar');
      await expect(openCalendar).toHaveAttribute('aria-expanded', 'false');
    });
  });
});
