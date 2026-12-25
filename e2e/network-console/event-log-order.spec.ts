// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Network events and event log', () => {
  test('Different buttons accumulate event log entries in click order', async ({ page }) => {
    let items: import('@playwright/test').Locator;

    await test.step('Navigate to /network_console.', async () => {
      await page.goto('/network_console');

      // expect: `#event-log` is empty.
      await expect(page.locator('#event-log li')).toHaveCount(0);
    });

    await test.step('Register a response listener for `/network_console/data`, click `#fetch-json`, and await the `li.fetch-json` item.', async () => {
      await Promise.all([
        page.waitForResponse((response) => response.url().includes('/network_console/data')),
        page.locator('#fetch-json').click(),
      ]);
      await expect(page.locator('#event-log li.fetch-json')).toHaveCount(1);

      // expect: `#event-log` has one item with class `fetch-json` and text `Fetched JSON: {"fruit":"apple","count":3}`.
      items = page.locator('#event-log li');
      await expect(items).toHaveCount(1);
      await expect(items.nth(0)).toHaveClass('fetch-json');
      await expect(items.nth(0)).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');
    });

    await test.step('Click `#log-console` and await the `li.log-console` item.', async () => {
      await page.locator('#log-console').click();
      await expect(page.locator('#event-log li.log-console')).toHaveCount(1);

      // expect: `#event-log` has two items; the second has class `log-console` and exact text `Logged a message, a warning and an error`.
      await expect(items).toHaveCount(2);
      await expect(items.nth(1)).toHaveClass('log-console');
      await expect(items.nth(1)).toHaveText('Logged a message, a warning and an error');
    });

    await test.step('Click `#csp-violation` and await the `li.csp-violation` item.', async () => {
      await page.locator('#csp-violation').click();
      await expect(page.locator('#event-log li.csp-violation')).toHaveCount(1);

      // expect: `#event-log` has three items with classes `fetch-json`, `log-console`, `csp-violation` in that DOM order.
      await expect(items).toHaveCount(3);
      expect(await items.evaluateAll((els) => els.map((el) => el.className))).toEqual([
        'fetch-json',
        'log-console',
        'csp-violation',
      ]);

      // expect: The third item has exact text `CSP violation: img-src (data)`.
      await expect(items.nth(2)).toHaveText('CSP violation: img-src (data)');
    });
  });
});
