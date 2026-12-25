// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Network events and event log', () => {
  test('Repeated fetches append one log entry per click', async ({ page }) => {
    let items: import('@playwright/test').Locator;

    await test.step('Navigate to /network_console.', async () => {
      await page.goto('/network_console');

      // expect: `#event-log` has zero items.
      await expect(page.locator('#event-log li')).toHaveCount(0);
    });

    await test.step('Wait for `/network_console/data` and click "Fetch JSON"; wait for the next `/network_console/data` response and click...', async () => {
      const waitData = () =>
        page.waitForResponse((response) => response.url().includes('/network_console/data'));
      const [firstResponse] = await Promise.all([waitData(), page.locator('#fetch-json').click()]);
      const [secondResponse] = await Promise.all([waitData(), page.locator('#fetch-json').click()]);

      // expect: Two data requests complete with status 200.
      expect(firstResponse.status()).toBe(200);
      expect(secondResponse.status()).toBe(200);

      // expect: `#event-log` has exactly two `<li>` items.
      items = page.locator('#event-log li');
      await expect(items).toHaveCount(2);
    });

    await test.step('Inspect both list items.', async () => {
      // expect: Both items have class `fetch-json`.
      await expect(items.nth(0)).toHaveClass('fetch-json');
      await expect(items.nth(1)).toHaveClass('fetch-json');

      // expect: Both items have the exact text `Fetched JSON: {"fruit":"apple","count":3}`.
      await expect(items.nth(0)).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');
      await expect(items.nth(1)).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');
    });
  });
});
