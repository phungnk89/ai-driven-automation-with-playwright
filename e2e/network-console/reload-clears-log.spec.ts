// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Console messages, JavaScript errors, CSP and reset', () => {
  test('Reloading clears the event log and restores the initial page', async ({ page }) => {
    let items: import('@playwright/test').Locator;

    await test.step('Navigate to /network_console, wait for `/network_console/data` while clicking `#fetch-json`, then click `#log-console...', async () => {
      await page.goto('/network_console');
      await Promise.all([
        page.waitForResponse((response) => response.url().includes('/network_console/data')),
        page.locator('#fetch-json').click(),
      ]);
      await expect(page.locator('#event-log li.fetch-json')).toHaveCount(1);
      await page.locator('#log-console').click();
      await expect(page.locator('#event-log li.log-console')).toHaveCount(1);

      // expect: `#event-log` has two items (classes `fetch-json`, `log-console`).
      items = page.locator('#event-log li');
      await expect(items).toHaveCount(2);
      expect(await items.evaluateAll((els) => els.map((el) => el.className))).toEqual([
        'fetch-json',
        'log-console',
      ]);
    });

    await test.step('Reload the page (`page.reload()`).', async () => {
      await page.reload();

      // expect: The heading "Network & Console" and all five buttons are visible.
      await expect(
        page.getByRole('heading', { name: 'Network & Console', level: 3 }),
      ).toBeVisible();
      for (const id of [
        '#fetch-json',
        '#fetch-error',
        '#log-console',
        '#throw-error',
        '#csp-violation',
      ]) {
        await expect(page.locator(id)).toBeVisible();
      }

      // expect: `#event-log` has zero `<li>` items.
      await expect(page.locator('#event-log li')).toHaveCount(0);
    });

    await test.step('Click `#fetch-json` once more (registering the response wait first).', async () => {
      await Promise.all([
        page.waitForResponse((response) => response.url().includes('/network_console/data')),
        page.locator('#fetch-json').click(),
      ]);

      // expect: `#event-log` has exactly one item with class `fetch-json` and text `Fetched JSON: {"fruit":"apple","count":3}`.
      await expect(items).toHaveCount(1);
      await expect(items.first()).toHaveClass('fetch-json');
      await expect(items.first()).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');
    });
  });
});
