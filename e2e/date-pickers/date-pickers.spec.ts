// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From native-all-types.spec.ts
test.describe('native-all-types', () => {
  test.describe('Native date and time inputs', () => {
    test('@regression All five native picker types populate the summary in DOM order', async ({
      page,
    }) => {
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
});

// From native-clear-fields.spec.ts
test.describe('native-clear-fields', () => {
  test.describe('Native date and time inputs', () => {
    test('@regression Clearing fields removes entries and restores the empty message', async ({
      page,
    }) => {
      await test.step("Navigate to /date_pickers and fill Date with '2026-04-15' and Time with '14:30'.", async () => {
        await page.goto('/date_pickers');
        await page.locator('#date').fill('2026-04-15');
        await page.locator('#time').fill('14:30');
        await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15, time: 14:30');
      });

      await test.step("Clear the Date input (fill with '').", async () => {
        await page.locator('#date').fill('');
        await expect(page.locator('#date')).toHaveValue('');
        await expect(page.locator('#native-result')).toHaveText('time: 14:30');
      });

      await test.step("Clear the Time input (fill with '').", async () => {
        await page.locator('#time').fill('');
        await expect(page.locator('#time')).toHaveValue('');
        await expect(page.locator('#native-result')).toHaveText('No values yet');
      });
    });
  });
});

// From native-date-boundaries.spec.ts
test.describe('native-date-boundaries', () => {
  test.describe('Native date and time inputs', () => {
    test('@regression Date boundary values at min and max are accepted as valid', async ({
      page,
    }) => {
      let date: import('@playwright/test').Locator;

      await test.step("Navigate to /date_pickers and fill Date with '2000-01-01' (the min attribute).", async () => {
        await page.goto('/date_pickers');
        date = page.locator('#date');
        await date.fill('2000-01-01');
        await expect(date).toHaveValue('2000-01-01');
        const minValidity = await date.evaluate((el) => {
          const input = el as HTMLInputElement;
          return { valid: input.validity.valid, rangeUnderflow: input.validity.rangeUnderflow };
        });
        expect(minValidity.valid).toBe(true);
        expect(minValidity.rangeUnderflow).toBe(false);
        await expect(page.locator('#native-result')).toHaveText('date: 2000-01-01');
      });

      await test.step("Fill Date with '2099-12-31' (the max attribute).", async () => {
        await date.fill('2099-12-31');
        await expect(date).toHaveValue('2099-12-31');
        const maxValidity = await date.evaluate((el) => {
          const input = el as HTMLInputElement;
          return { valid: input.validity.valid, rangeOverflow: input.validity.rangeOverflow };
        });
        expect(maxValidity.valid).toBe(true);
        expect(maxValidity.rangeOverflow).toBe(false);
        await expect(page.locator('#native-result')).toHaveText('date: 2099-12-31');
      });
    });
  });
});

// From native-date-out-of-range.spec.ts
test.describe('native-date-out-of-range', () => {
  test.describe('Native date and time inputs', () => {
    test('@regression Out-of-range dates fail constraint validation', async ({ page }) => {
      let date: import('@playwright/test').Locator;

      await test.step("Navigate to /date_pickers and fill Date with '1999-12-31' (one day below min).", async () => {
        await page.goto('/date_pickers');
        date = page.locator('#date');
        await date.fill('1999-12-31');
        await expect(date).toHaveValue('1999-12-31');
        const under = await date.evaluate((el) => {
          const input = el as HTMLInputElement;
          return {
            valid: input.validity.valid,
            rangeUnderflow: input.validity.rangeUnderflow,
            validationMessage: input.validationMessage,
          };
        });
        expect(under.valid).toBe(false);
        expect(under.rangeUnderflow).toBe(true);
        expect(under.validationMessage).not.toBe('');
        await expect(page.locator('#native-result')).toHaveText('date: 1999-12-31');
      });

      await test.step("Fill Date with '2100-01-01' (one day above max).", async () => {
        await date.fill('2100-01-01');
        await expect(date).toHaveValue('2100-01-01');
        const over = await date.evaluate((el) => {
          const input = el as HTMLInputElement;
          return { valid: input.validity.valid, rangeOverflow: input.validity.rangeOverflow };
        });
        expect(over.valid).toBe(false);
        expect(over.rangeOverflow).toBe(true);
        await expect(page.locator('#native-result')).toHaveText('date: 2100-01-01');
      });

      await test.step("Fill Date with '2000-01-01'.", async () => {
        await date.fill('2000-01-01');
        const valid = await date.evaluate((el) => (el as HTMLInputElement).validity.valid);
        expect(valid).toBe(true);
        await expect(page.locator('#native-result')).toHaveText('date: 2000-01-01');
      });
    });
  });
});

// From native-initial-state.spec.ts
test.describe('native-initial-state', () => {
  test.describe('Native date and time inputs', () => {
    test('@regression Initial state of native pickers', async ({ page }) => {
      await test.step('Navigate to /date_pickers.', async () => {
        await page.goto('/date_pickers');
        await expect(page).toHaveTitle('The Internet');
        await expect(
          page.getByRole('heading', { level: 3, name: 'Date & Time Pickers' }),
        ).toBeVisible();
        await expect(page.getByRole('heading', { level: 4, name: 'Native inputs' })).toBeVisible();
        await expect(
          page.getByRole('heading', { level: 4, name: 'Calendar widget' }),
        ).toBeVisible();
      });

      await test.step('Inspect the five native inputs by label: Date, Time, Date and time, Month, Week.', async () => {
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
      });

      await test.step('Read the text of #native-result.', async () => {
        await expect(page.locator('#native-result')).toHaveText('No values yet');
      });

      await test.step('Inspect the Appointment field and #open-calendar button.', async () => {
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
  });
});

// From native-invalid-format.spec.ts
test.describe('native-invalid-format', () => {
  test.describe('Native date and time inputs', () => {
    test('@regression Malformed and impossible values are rejected by native inputs', async ({
      page,
    }) => {
      await test.step('Navigate to /date_pickers.', async () => {
        await page.goto('/date_pickers');
        await expect(page.locator('#native-result')).toHaveText('No values yet');
      });

      await test.step("Attempt to fill #date with '15/04/2026' (non-YYYY-MM-DD format).", async () => {
        await page.locator('#date').fill('15/04/2026');
        await expect(page.locator('#date')).toHaveValue('');
        await expect(page.locator('#native-result')).toHaveText('No values yet');
      });

      await test.step("Attempt to fill #time with '25:00' and #month with '2026-13'.", async () => {
        await page.locator('#time').fill('25:00');
        await page.locator('#month').fill('2026-13');
        await expect(page.locator('#time')).toHaveValue('');
        await expect(page.locator('#month')).toHaveValue('');
        await expect(page.locator('#native-result')).toHaveText('No values yet');
      });

      await test.step("Attempt to fill #date with '2026-02-30' (impossible calendar date).", async () => {
        await page.locator('#date').fill('2026-02-30');
        await expect(page.locator('#date')).toHaveValue('');
        await expect(page.locator('#native-result')).toHaveText('No values yet');
      });
    });
  });
});

// From native-update-value.spec.ts
test.describe('native-update-value', () => {
  test.describe('Native date and time inputs', () => {
    test('@regression Updating a value replaces its summary entry', async ({ page }) => {
      await test.step("Navigate to /date_pickers and fill Date with '2026-04-15'.", async () => {
        await page.goto('/date_pickers');
        await page.locator('#date').fill('2026-04-15');
        await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15');
      });

      await test.step("Fill Date with '2027-12-31'.", async () => {
        await page.locator('#date').fill('2027-12-31');
        await expect(page.locator('#date')).toHaveValue('2027-12-31');
        await expect(page.locator('#native-result')).toHaveText('date: 2027-12-31');
      });

      await test.step("Fill Time with '08:05', then change Time to '23:59'.", async () => {
        await page.locator('#time').fill('08:05');
        await expect(page.locator('#native-result')).toHaveText('date: 2027-12-31, time: 08:05');
        await page.locator('#time').fill('23:59');
        await expect(page.locator('#native-result')).toHaveText('date: 2027-12-31, time: 23:59');
      });
    });
  });
});

// From native-valid-date.spec.ts
test.describe('native-valid-date', () => {
  test.describe('Native date and time inputs', () => {
    test('@regression Entering a valid date updates the summary', async ({ page }) => {
      await test.step('Navigate to /date_pickers.', async () => {
        await page.goto('/date_pickers');
        await expect(page.locator('#native-result')).toHaveText('No values yet');
      });

      await test.step("Fill the Date input (#date) with '2026-04-15'.", async () => {
        const date = page.locator('#date');
        await date.fill('2026-04-15');
        await expect(date).toHaveValue('2026-04-15');
        await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15');
      });

      await test.step('Verify no navigation or form submission occurs.', async () => {
        await expect(page).toHaveURL('/date_pickers');
        await expect(page.locator('#native-result')).toHaveText('date: 2026-04-15');
      });
    });
  });
});

// From page-navigation-links.spec.ts
test.describe('page-navigation-links', () => {
  test.describe('Page behavior and navigation', () => {
    test('@regression Header and footer links navigate correctly', async ({ page }) => {
      await test.step('Navigate to /date_pickers.', async () => {
        await page.goto('/date_pickers');
        await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
          'href',
          '#content',
        );
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });

      await test.step("Click the header home link ('The Internet: home') and wait for navigation.", async () => {
        await page.getByRole('link', { name: 'The Internet: home' }).click();
        await expect(page).toHaveURL('/');
        const datePickersLink = page.getByRole('link', {
          name: 'Date & Time Pickers',
          exact: true,
        });
        await expect(datePickersLink).toBeVisible();
        await expect(datePickersLink).toHaveAttribute('href', '/date_pickers');
        await expect.poll(() => page.locator('#content li a').count()).toBeGreaterThan(0);
      });

      await test.step('Go back to the previous page.', async () => {
        await page.goBack();
        await expect(page).toHaveURL('/date_pickers');
        await expect(
          page.getByRole('heading', { level: 3, name: 'Date & Time Pickers' }),
        ).toBeVisible();
      });
    });
  });
});

// From page-reload-reset.spec.ts
test.describe('page-reload-reset', () => {
  test.describe('Page behavior and navigation', () => {
    test('@regression Reloading the page resets all picker state', async ({ page }) => {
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
});

// From widget-keyboard.spec.ts
test.describe('widget-keyboard', () => {
  test.describe('Calendar widget', () => {
    test('@regression Calendar widget supports keyboard activation of day buttons', async ({
      page,
    }) => {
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
});

// From widget-leap-year.spec.ts
test.describe('widget-leap-year', () => {
  test.describe('Calendar widget', () => {
    test('@regression February grid handles leap years correctly', async ({ page }) => {
      let dayButtons: import('@playwright/test').Locator;

      await test.step('Navigate to /date_pickers?month=2024-02 and open the calendar.', async () => {
        await page.goto('/date_pickers?month=2024-02');
        await page.locator('#open-calendar').click();
        dayButtons = page.locator('#calendar-days button');
        await expect(page.locator('#calendar-month')).toHaveText('February 2024');
        await expect(dayButtons).toHaveCount(29);
        await expect(dayButtons.first()).toHaveAttribute('data-date', '2024-02-01');
        await expect(dayButtons.last()).toHaveAttribute('data-date', '2024-02-29');
      });

      await test.step("Click day '29' (data-date='2024-02-29').", async () => {
        await page.locator('#calendar-days button[data-date="2024-02-29"]').click();
        await expect(page.locator('#widget-date')).toHaveValue('2024-02-29');
      });

      await test.step('Navigate to /date_pickers?month=2023-02 and open the calendar.', async () => {
        await page.goto('/date_pickers?month=2023-02');
        await page.locator('#open-calendar').click();
        await expect(page.locator('#calendar-month')).toHaveText('February 2023');
        await expect(dayButtons).toHaveCount(28);
        await expect(dayButtons.first()).toHaveAttribute('data-date', '2023-02-01');
        await expect(dayButtons.last()).toHaveAttribute('data-date', '2023-02-28');
        await expect(page.locator('#calendar-days button[data-date="2023-02-29"]')).toHaveCount(0);
      });
    });
  });
});

// From widget-month-navigation-year.spec.ts
test.describe('widget-month-navigation-year', () => {
  test.describe('Calendar widget', () => {
    test('@regression Month navigation crosses year boundaries', async ({ page }) => {
      let dayButtons: import('@playwright/test').Locator;

      await test.step('Navigate to /date_pickers?month=2026-12 and open the calendar.', async () => {
        await page.goto('/date_pickers?month=2026-12');
        await page.locator('#open-calendar').click();
        await expect(page.locator('#calendar-month')).toHaveText('December 2026');
      });

      await test.step("Click the 'Next month' button (#next-month).", async () => {
        await page.locator('#next-month').click();
        dayButtons = page.locator('#calendar-days button');
        await expect(page.locator('#calendar-month')).toHaveText('January 2027');
        await expect(dayButtons).toHaveCount(31);
        await expect(dayButtons.first()).toHaveAttribute('data-date', '2027-01-01');
        await expect(dayButtons.last()).toHaveAttribute('data-date', '2027-01-31');
        await expect(page.locator('#calendar')).toBeVisible();
        await expect(page.locator('#open-calendar')).toHaveText('Close calendar');
      });

      await test.step("Navigate to /date_pickers?month=2026-01, open the calendar and click 'Previous month' (#previous-month).", async () => {
        await page.goto('/date_pickers?month=2026-01');
        await page.locator('#open-calendar').click();
        await expect(page.locator('#calendar-month')).toHaveText('January 2026');
        await page.locator('#previous-month').click();
        await expect(page.locator('#calendar-month')).toHaveText('December 2025');
        await expect(dayButtons).toHaveCount(31);
        await expect(dayButtons.first()).toHaveAttribute('data-date', '2025-12-01');
        await expect(dayButtons.last()).toHaveAttribute('data-date', '2025-12-31');
      });
    });
  });
});

// From widget-month-query-invalid.spec.ts
test.describe('widget-month-query-invalid', () => {
  test.describe('Calendar widget', () => {
    test('@regression Invalid ?month query parameters fall back to the current month', async ({
      page,
    }) => {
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
});

// From widget-month-query-valid.spec.ts
test.describe('widget-month-query-valid', () => {
  test.describe('Calendar widget', () => {
    test('@regression Valid ?month query parameter renders the requested month with correct weekday alignment', async ({
      page,
    }) => {
      let calendar: import('@playwright/test').Locator;
      let dayButtons: import('@playwright/test').Locator;

      await test.step("Navigate to /date_pickers?month=2026-04 and click 'Open calendar'.", async () => {
        await page.goto('/date_pickers?month=2026-04');
        await page.locator('#open-calendar').click();
        calendar = page.locator('#calendar');
        dayButtons = page.locator('#calendar-days button');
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
        await expect(firstRowCells.nth(2).locator('button')).toHaveAttribute(
          'data-date',
          '2026-04-01',
        );
      });

      await test.step("Click 'Next month' and then 'Previous month' twice.", async () => {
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
  });
});

// From widget-open-current-month.spec.ts
test.describe('widget-open-current-month', () => {
  test.describe('Calendar widget', () => {
    test('@regression Opening the calendar shows the current month', async ({ page }) => {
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
        const lastDate =
          now.year + '-' + now.month + '-' + String(now.daysInMonth).padStart(2, '0');
        await expect(dayButtons.first()).toHaveAttribute('data-date', firstDate);
        await expect(dayButtons.last()).toHaveAttribute('data-date', lastDate);
        await expect(page.locator('#calendar-days button.selected')).toHaveCount(0);
      });
    });
  });
});

// From widget-readonly.spec.ts
test.describe('widget-readonly', () => {
  test.describe('Calendar widget', () => {
    test('@regression Appointment field is read-only and rejects direct typing', async ({
      page,
    }) => {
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
});

// From widget-select-after-navigation.spec.ts
test.describe('widget-select-after-navigation', () => {
  test.describe('Calendar widget', () => {
    test('@regression Selecting a date after navigating to another month', async ({ page }) => {
      await test.step('Navigate to /date_pickers?month=2026-04 and open the calendar.', async () => {
        await page.goto('/date_pickers?month=2026-04');
        await page.locator('#open-calendar').click();
        await expect(page.locator('#calendar-month')).toHaveText('April 2026');
      });

      await test.step("Click 'Next month' twice, then click the day button with data-date='2026-06-15'.", async () => {
        await page.locator('#next-month').click();
        await expect(page.locator('#calendar-month')).toHaveText('May 2026');
        await page.locator('#next-month').click();
        await expect(page.locator('#calendar-month')).toHaveText('June 2026');
        await page.locator('#calendar-days button[data-date="2026-06-15"]').click();
        await expect(page.locator('#widget-date')).toHaveValue('2026-06-15');
        await expect(page.locator('#calendar')).toBeHidden();
        await expect(page.locator('#open-calendar')).toHaveText('Open calendar');
        await expect(page.locator('#open-calendar')).toHaveAttribute('aria-expanded', 'false');
      });

      await test.step('Reopen the calendar.', async () => {
        await page.locator('#open-calendar').click();
        await expect(page.locator('#calendar-month')).toHaveText('June 2026');
        const selected = page.locator('#calendar-days button.selected');
        await expect(selected).toHaveCount(1);
        await expect(selected).toHaveAttribute('data-date', '2026-06-15');
      });
    });
  });
});

// From widget-select-day.spec.ts
test.describe('widget-select-day', () => {
  test.describe('Calendar widget', () => {
    test('@regression Selecting a day fills the appointment field and closes the calendar', async ({
      page,
    }) => {
      await test.step('Navigate to /date_pickers?month=2026-02 and open the calendar.', async () => {
        await page.goto('/date_pickers?month=2026-02');
        await page.locator('#open-calendar').click();
        await expect(page.locator('#calendar-month')).toHaveText('February 2026');
      });

      await test.step("Click the day button with text '5' (data-date='2026-02-05').", async () => {
        const dayFive = page.locator('#calendar-days button[data-date="2026-02-05"]');
        await expect(dayFive).toHaveText('5');
        await dayFive.click();
        await expect(page.locator('#widget-date')).toHaveValue('2026-02-05');
        await expect(page.locator('#calendar')).toBeHidden();
        await expect(page.locator('#open-calendar')).toHaveAttribute('aria-expanded', 'false');
        await expect(page.locator('#open-calendar')).toHaveText('Open calendar');
        await expect(page.locator('#native-result')).toHaveText('No values yet');
      });

      await test.step('Open the calendar again.', async () => {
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
  });
});

// From widget-toggle-close.spec.ts
test.describe('widget-toggle-close', () => {
  test.describe('Calendar widget', () => {
    test('@regression Toggle button closes the calendar without changing the value', async ({
      page,
    }) => {
      let openCalendar: import('@playwright/test').Locator;

      await test.step("Navigate to /date_pickers and click 'Open calendar'.", async () => {
        await page.goto('/date_pickers');
        openCalendar = page.locator('#open-calendar');
        await openCalendar.click();
        await expect(page.locator('#calendar')).toBeVisible();
        await expect(openCalendar).toHaveText('Close calendar');
        await expect(openCalendar).toHaveAttribute('aria-expanded', 'true');
      });

      await test.step("Click the toggle button again ('Close calendar').", async () => {
        await openCalendar.click();
        await expect(page.locator('#calendar')).toBeHidden();
        await expect(openCalendar).toHaveText('Open calendar');
        await expect(openCalendar).toHaveAttribute('aria-expanded', 'false');
        await expect(page.locator('#widget-date')).toHaveValue('');
      });

      await test.step("Navigate with ?month=2026-04, open the calendar, click 'Next month' (heading 'May 2026'), close via the toggle, then...", async () => {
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
  });
});
