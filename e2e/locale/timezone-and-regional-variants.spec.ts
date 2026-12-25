// spec: specs/locale.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Browser locale and time zone formatting', () => {
  test('Time zone changes the displayed hour while locale controls format style', async ({
    openPage,
  }) => {
    await test.step("Create a context with locale 'en-US' and timezoneId 'America/New_York', navigate to /locale, then close the context.", async () => {
      {
        const { page } = await openPage({ locale: 'en-US', timezoneId: 'America/New_York' });
        await page.goto('/locale');

        // expect: `#browser-language` is 'en-US', `#browser-timezone` is 'America/New_York'.
        await expect(page.locator('#browser-language')).toHaveText('en-US');
        await expect(page.locator('#browser-timezone')).toHaveText('America/New_York');

        // expect: `#formatted-date` is 'Wednesday, April 15, 2026 at 8:00 AM' (UTC noon minus 4 hours in April).
        await expect(page.locator('#formatted-date')).toHaveText(
          'Wednesday, April 15, 2026 at 8:00 AM',
        );

        // expect: `#formatted-number` is '1,234,567.891' and `#formatted-price` is '€1,234.50'.
        await expect(page.locator('#formatted-number')).toHaveText('1,234,567.891');
        await expect(page.locator('#formatted-price')).toHaveText('€1,234.50');

        // expect: `#greeting` is 'Hello!' and `#server-language` is 'en'.
        await expect(page.locator('#greeting')).toHaveText('Hello!');
        await expect(page.locator('#server-language')).toHaveText('en');
      }
    });

    await test.step("Create a context with locale 'en-GB' and timezoneId 'Europe/London', navigate to /locale, then close the context.", async () => {
      {
        const { page } = await openPage({ locale: 'en-GB', timezoneId: 'Europe/London' });
        await page.goto('/locale');

        // expect: `#browser-language` is 'en-GB', `#browser-timezone` is 'Europe/London'.
        await expect(page.locator('#browser-language')).toHaveText('en-GB');
        await expect(page.locator('#browser-timezone')).toHaveText('Europe/London');

        // expect: `#formatted-date` is 'Wednesday, 15 April 2026 at 13:00' (24-hour clock and day-before-month ordering, UTC+1 in April).
        await expect(page.locator('#formatted-date')).toHaveText(
          'Wednesday, 15 April 2026 at 13:00',
        );

        // expect: `#formatted-number` is '1,234,567.891' and `#formatted-price` is '€1,234.50'.
        await expect(page.locator('#formatted-number')).toHaveText('1,234,567.891');
        await expect(page.locator('#formatted-price')).toHaveText('€1,234.50');

        // expect: `#greeting` is 'Hello!' and `#server-language` is 'en'.
        await expect(page.locator('#greeting')).toHaveText('Hello!');
        await expect(page.locator('#server-language')).toHaveText('en');
      }
    });
  });
});
