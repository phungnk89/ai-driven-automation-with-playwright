// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Invalid ?month query parameters fall back to the current month', async ({ page }) => {
    let current: { label: string; daysInMonth: number };

    await test.step('Compute the current month label dynamically using new Date() and Intl.DateTimeFormat.', async () => {
      await page.goto('/date_pickers');
      current = await page.evaluate(() => {
        const now = new Date();
        const year = now.getFullYear();
        const monthIndex = now.getMonth();
        return {
          label: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(now),
          daysInMonth: new Date(year, monthIndex + 1, 0).getDate(),
        };
      });
      expect(current.label).toMatch(/^[A-Z][a-z]+ \d{4}$/);
    });

    await test.step("For each invalid value navigate to /date_pickers?month=<value> and click 'Open calendar'.", async () => {
      for (const value of ['2026-13', '2026-00', 'abc', '2026-1', '2026-04-01']) {
        await page.goto('/date_pickers?month=' + value);
        await page.locator('#open-calendar').click();
        await expect(page.locator('#calendar-month')).toHaveText(current.label);
        await expect(page.locator('#calendar-days button')).toHaveCount(current.daysInMonth);
      }
    });
  });
});
