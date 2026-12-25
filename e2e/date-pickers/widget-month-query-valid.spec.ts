// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Calendar widget', () => {
  test('Valid ?month query parameter renders the requested month with correct weekday alignment', async ({
    page,
  }) => {
    // 1. Navigate to /date_pickers?month=2026-04 and click 'Open calendar'.
    await page.goto('/date_pickers?month=2026-04');
    await page.locator('#open-calendar').click();
    const calendar = page.locator('#calendar');
    const dayButtons = page.locator('#calendar-days button');
    await expect(calendar).toBeVisible();
    await expect(page.locator('#calendar-month')).toHaveText('April 2026');
    await expect(dayButtons).toHaveCount(30);
    await expect(dayButtons.first()).toHaveAttribute('data-date', '2026-04-01');
    await expect(dayButtons.last()).toHaveAttribute('data-date', '2026-04-30');

    // April 1, 2026 is a Wednesday, so the first week row has 2 empty leading cells (Monday and Tuesday) before day 1.
    const firstRowCells = page.locator('#calendar-days tr').first().locator('td');
    await expect(firstRowCells).toHaveCount(7);
    await expect(firstRowCells.nth(0)).toHaveText('');
    await expect(firstRowCells.nth(1)).toHaveText('');
    await expect(firstRowCells.nth(0).locator('button')).toHaveCount(0);
    await expect(firstRowCells.nth(1).locator('button')).toHaveCount(0);
    await expect(firstRowCells.nth(2).locator('button')).toHaveAttribute('data-date', '2026-04-01');

    // 2. Click 'Next month' and then 'Previous month' twice.
    await page.locator('#next-month').click();
    await expect(page.locator('#calendar-month')).toHaveText('May 2026');
    await expect(dayButtons).toHaveCount(31);
    await expect(calendar).toBeVisible();

    await page.locator('#previous-month').click();
    await expect(page.locator('#calendar-month')).toHaveText('April 2026');
    await expect(dayButtons).toHaveCount(30);
    await expect(calendar).toBeVisible();

    await page.locator('#previous-month').click();
    await expect(page.locator('#calendar-month')).toHaveText('March 2026');
    await expect(dayButtons).toHaveCount(31);
    await expect(calendar).toBeVisible();
  });
});
