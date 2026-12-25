// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Native date and time inputs', () => {
  test('Initial state of native pickers', async ({ page }) => {
    // 1. Navigate to /date_pickers.
    await page.goto('/date_pickers');
    await expect(page).toHaveTitle('The Internet');
    await expect(
      page.getByRole('heading', { level: 3, name: 'Date & Time Pickers' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { level: 4, name: 'Native inputs' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 4, name: 'Calendar widget' })).toBeVisible();

    // 2. Inspect the five native inputs by label: Date, Time, Date and time, Month, Week.
    const date = page.getByLabel('Date', { exact: true });
    const time = page.getByLabel('Time', { exact: true });
    const datetime = page.getByLabel('Date and time', { exact: true });
    const month = page.getByLabel('Month', { exact: true });
    const week = page.getByLabel('Week', { exact: true });

    for (const input of [date, time, datetime, month, week]) {
      await expect(input).toBeVisible();
      await expect(input).toBeEnabled();
      await expect(input).toHaveValue('');
    }

    await expect(date).toHaveAttribute('type', 'date');
    await expect(date).toHaveAttribute('min', '2000-01-01');
    await expect(date).toHaveAttribute('max', '2099-12-31');
    await expect(time).toHaveAttribute('type', 'time');
    await expect(datetime).toHaveAttribute('type', 'datetime-local');
    await expect(month).toHaveAttribute('type', 'month');
    await expect(week).toHaveAttribute('type', 'week');

    // 3. Read the text of #native-result.
    await expect(page.locator('#native-result')).toHaveText('No values yet');

    // 4. Inspect the Appointment field and #open-calendar button.
    const appointment = page.getByLabel('Appointment', { exact: true });
    await expect(appointment).toHaveAttribute('placeholder', 'YYYY-MM-DD');
    await expect(appointment).toHaveValue('');
    await expect(appointment).toHaveAttribute('type', 'text');
    await expect(appointment).toHaveAttribute('readonly', '');

    const openCalendar = page.locator('#open-calendar');
    await expect(openCalendar).toHaveAttribute('aria-expanded', 'false');
    await expect(openCalendar).toHaveText('Open calendar');
    await expect(page.locator('#calendar')).toBeHidden();
  });
});
