// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page behavior and navigation', () => {
  test('Reloading the page resets all picker state', async ({ page }) => {
    await test.step('Navigate to /date_pickers.', async () => {
      await page.goto('/date_pickers');
      for (const id of ['#date', '#time', '#datetime', '#month', '#week']) {
        await expect(page.locator(id)).toHaveValue('');
      }
      await expect(page.locator('#native-result')).toHaveText('No values yet');
    });

    await test.step("Fill #date with '2026-04-15', fill #time with '14:30', then open the calendar and select a day in the current month.", async () => {
      await page.locator('#date').fill('2026-04-15');
      await page.locator('#time').fill('14:30');
      await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15, time: 14:30');

      const selectedDate = await page.evaluate(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        return year + '-' + month + '-15';
      });
      await page.locator('#open-calendar').click();
      await page.locator('#calendar-days button[data-date="' + selectedDate + '"]').click();
      await expect(page.locator('#widget-date')).toHaveValue(selectedDate);
      await expect(page.locator('#calendar')).toBeHidden();
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();
      for (const id of ['#date', '#time', '#datetime', '#month', '#week']) {
        await expect(page.locator(id)).toHaveValue('');
      }
      await expect(page.locator('#native-result')).toHaveText('No values yet');
      await expect(page.locator('#widget-date')).toHaveValue('');
      await expect(page.locator('#calendar')).toBeHidden();
      await expect(page.locator('#open-calendar')).toHaveText('Open calendar');
      await expect(page.locator('#open-calendar')).toHaveAttribute('aria-expanded', 'false');
    });
  });
});
