// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Network events and event log', () => {
  test('Fetch JSON sends a request and logs the parsed response', async ({ page }) => {
    await test.step('Navigate to /network_console.', async () => {
      await page.goto('/network_console');

      // expect: `#event-log` is empty.
      await expect(page.locator('#event-log li')).toHaveCount(0);
    });

    await test.step('Register a response listener for `/network_console/data`, then click "Fetch JSON" (`#fetch-json`).', async () => {
      const requestPromise = page.waitForRequest((request) =>
        request.url().includes('/network_console/data'),
      );
      const responsePromise = page.waitForResponse((response) =>
        response.url().includes('/network_console/data'),
      );
      await page.locator('#fetch-json').click();
      const request = await requestPromise;
      const response = await responsePromise;

      // expect: A `GET` request is made to `https://the-internet.herokuapp.com/network_console/data`.
      expect(request.method()).toBe('GET');
      expect(request.url()).toBe(fullUrl('/network_console/data'));

      // expect: The response status is 200 and its content-type is `application/json`.
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');

      // expect: The JSON body equals `{"fruit":"apple","count":3}` (fruit `apple`, count `3`).
      const body = await response.json();
      expect(body).toEqual({ fruit: 'apple', count: 3 });
      expect(body.fruit).toBe('apple');
      expect(body.count).toBe(3);
    });

    await test.step('Wait for the event log to update.', async () => {
      const items = page.locator('#event-log li');
      await expect(items).toHaveCount(1);

      // expect: `#event-log` contains exactly one `<li>`.
      await expect(items).toHaveCount(1);

      // expect: The item has class `fetch-json`.
      await expect(items.first()).toHaveClass('fetch-json');

      // expect: Its text is exactly `Fetched JSON: {"fruit":"apple","count":3}`.
      await expect(items.first()).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');
    });
  });
});
