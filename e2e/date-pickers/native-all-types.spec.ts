// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('All five native picker types populate the summary in DOM order', async ({ page }) => {
    await test.step('Navigate to /date_pickers.', async () => {
      await page.goto('/date_pickers');
      for (const id of ['#date', '#time', '#datetime', '#month', '#week']) {
        await expect(page.locator(id)).toHaveValue('');
      }
      await expect(page.locator('#native-result')).toHaveText('No values yet');
    });

    await test.step("Fill the Week input (#week) with '2026-W16'.", async () => {
      await page.locator('#week').fill('2026-W16');
      await expect(page.locator('#week')).toHaveValue('2026-W16');
      await expect(page.locator('#native-result')).toHaveText('week: 2026-W16');
    });

    await test.step("Fill the Date input (#date) with '2026-04-15'.", async () => {
      await page.locator('#date').fill('2026-04-15');
      await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15, week: 2026-W16');
    });

    await test.step("Fill the Time input (#time) with '14:30'.", async () => {
      await page.locator('#time').fill('14:30');
      await expect(page.locator('#time')).toHaveValue('14:30');
      await expect(page.locator('#native-result')).toHaveText(
        'date: 2026-04-15, time: 14:30, week: 2026-W16',
      );
    });

    await test.step("Fill the Date and time input (#datetime) with '2026-04-15T09:45'.", async () => {
      await page.locator('#datetime').fill('2026-04-15T09:45');
      await expect(page.locator('#datetime')).toHaveValue('2026-04-15T09:45');
      await expect(page.locator('#native-result')).toHaveText(
        'date: 2026-04-15, time: 14:30, datetime: 2026-04-15T09:45, week: 2026-W16',
      );
    });

    await test.step("Fill the Month input (#month) with '2026-04'.", async () => {
      await page.locator('#month').fill('2026-04');
      await expect(page.locator('#month')).toHaveValue('2026-04');
      await expect(page.locator('#native-result')).toHaveText(
        'date: 2026-04-15, time: 14:30, datetime: 2026-04-15T09:45, month: 2026-04, week: 2026-W16',
      );
    });
  });
});
