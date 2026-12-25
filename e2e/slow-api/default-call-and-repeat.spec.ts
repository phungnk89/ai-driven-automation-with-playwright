// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page state and successful calls', () => {
  test('Default call succeeds and a second call resets the attempts list', async ({ page }) => {
    test.setTimeout(60000);
    let button: import('@playwright/test').Locator;
    let statusText: import('@playwright/test').Locator;
    let attemptItems: import('@playwright/test').Locator;
    let requestUrls: string[];
    let firstResponsePromise: Promise<import('@playwright/test').Response>;

    await test.step('Navigate to /slow_api and confirm defaults.', async () => {
      await page.goto('/slow_api');
      await expect(page.locator('#delay')).toHaveValue('1000');
      await expect(page.locator('#fail')).toHaveValue('0');
      await expect(page.locator('#status')).toHaveValue('500');
      await expect(page.locator('#retry')).toBeChecked();
      await expect(page.locator('#status-text')).toHaveText('Not called yet');

      // expect: The "Call the API" button is enabled and #attempts has zero items.
      button = page.locator('#call-api');
      statusText = page.locator('#status-text');
      attemptItems = page.locator('#attempts li');
      await expect(button).toBeEnabled();
      await expect(attemptItems).toHaveCount(0);
    });

    await test.step('Start listening for requests/responses to /slow_api/data, then click "Call the API".', async () => {
      requestUrls = [];
      page.on('request', (request) => {
        if (request.url().includes('/slow_api/data')) {
          requestUrls.push(request.url());
        }
      });
      firstResponsePromise = page.waitForResponse(
        (response) => response.url().includes('/slow_api/data'),
        { timeout: 25000 },
      );

      await button.click();

      // expect: #status-text immediately shows "Loading (attempt 1)..." (the request is still in flight while delay=1000).
      await expect(statusText).toHaveText('Loading (attempt 1)...');

      // expect: #call-api is disabled during the request.
      await expect(button).toBeDisabled();

      // expect: #attempts has zero items.
      await expect(attemptItems).toHaveCount(0);
    });

    await test.step('Wait for the request to complete.', async () => {
      const firstResponse = await firstResponsePromise;

      // expect: One GET request to /slow_api/data is observed with query delay=1000&fail=0&status=500&attempt=1.
      expect(requestUrls).toHaveLength(1);
      expect(firstResponse.request().method()).toBe('GET');
      expect(new URL(firstResponse.url()).search).toBe('?delay=1000&fail=0&status=500&attempt=1');

      // expect: The response status is 200 with content-type application/json.
      expect(firstResponse.status()).toBe(200);
      expect(firstResponse.headers()['content-type'] ?? '').toContain('application/json');

      // expect: #status-text becomes "Data loaded on attempt 1" (observed ~2.0 s after the click; allow a generous timeout).
      await expect(statusText).toHaveText('Data loaded on attempt 1', { timeout: 25000 });

      // expect: #attempts contains exactly one item: "200: Data loaded on attempt 1".
      await expect(attemptItems).toHaveText(['200: Data loaded on attempt 1']);

      // expect: #call-api is enabled again.
      await expect(button).toBeEnabled();
    });

    await test.step('Click "Call the API" a second time.', async () => {
      const secondResponsePromise = page.waitForResponse(
        (response) => response.url().includes('/slow_api/data'),
        { timeout: 25000 },
      );
      await button.click();

      // expect: #attempts is cleared to zero items while the new call is in flight.
      await expect(attemptItems).toHaveCount(0);

      // expect: #status-text shows "Loading (attempt 1)..." and #call-api is disabled.
      await expect(statusText).toHaveText('Loading (attempt 1)...');
      await expect(button).toBeDisabled();

      // expect: After completion #status-text is "Data loaded on attempt 1" and #attempts contains exactly one item "200: Data loaded on attempt 1" (not two items).
      const secondResponse = await secondResponsePromise;
      expect(secondResponse.status()).toBe(200);
      await expect(statusText).toHaveText('Data loaded on attempt 1', { timeout: 25000 });
      await expect(attemptItems).toHaveCount(1);
      await expect(attemptItems).toHaveText(['200: Data loaded on attempt 1']);
    });
  });
});
