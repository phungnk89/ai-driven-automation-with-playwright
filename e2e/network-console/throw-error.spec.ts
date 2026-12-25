// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Console messages, JavaScript errors, CSP and reset', () => {
  test('Throwing a JavaScript error raises pageerror and logs an uncaught error', async ({
    page,
  }) => {
    let pageErrors: Error[];
    let items: import('@playwright/test').Locator;

    await test.step('Navigate to /network_console and start collecting `pageerror` events and console messages before any click.', async () => {
      pageErrors = [];
      const consoleMessages: { type: string; text: string }[] = [];
      page.on('pageerror', (error) => pageErrors.push(error));
      page.on('console', (message) =>
        consoleMessages.push({ type: message.type(), text: message.text() }),
      );
      await page.goto('/network_console');

      // expect: `#event-log` is empty.
      await expect(page.locator('#event-log li')).toHaveCount(0);

      // expect: No `pageerror` has been recorded yet.
      expect(pageErrors).toHaveLength(0);
    });

    await test.step('Click `#throw-error` ("Throw a JavaScript error").', async () => {
      const errorPromise = page.waitForEvent('pageerror');
      await page.locator('#throw-error').click();
      const pageError = await errorPromise;

      // expect: A `pageerror` event is emitted asynchronously with error name `Error` and message `the-internet: thrown on purpose`.
      expect(pageError.name).toBe('Error');
      expect(pageError.message).toBe('the-internet: thrown on purpose');
    });

    await test.step('Wait for the event log item.', async () => {
      items = page.locator('#event-log li');
      await expect(items).toHaveCount(1);

      // expect: `#event-log` has exactly one item with class `throw-error`.
      await expect(items.first()).toHaveClass('throw-error');

      // expect: Its exact text is `Uncaught error: Uncaught Error: the-internet: thrown on purpose`.
      await expect(items.first()).toHaveText(
        'Uncaught error: Uncaught Error: the-internet: thrown on purpose',
      );
    });

    await test.step('Verify the page still works afterwards by waiting for `/network_console/data` and clicking `#fetch-json`.', async () => {
      await Promise.all([
        page.waitForResponse((response) => response.url().includes('/network_console/data')),
        page.locator('#fetch-json').click(),
      ]);

      // expect: A second item with class `fetch-json` and text `Fetched JSON: {"fruit":"apple","count":3}` is appended.
      await expect(items).toHaveCount(2);
      await expect(items.nth(1)).toHaveClass('fetch-json');
      await expect(items.nth(1)).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');

      // expect: No additional `pageerror` is emitted.
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: no additional pageerror
      await page.waitForTimeout(250);
      expect(pageErrors).toHaveLength(1);
    });
  });
});
