// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Retries on failure', () => {
  test('Retry disabled gives up after the first attempt', async ({ page }) => {
    let requests: string[];
    let statusText: import('@playwright/test').Locator;
    let attemptItems: import('@playwright/test').Locator;

    await test.step('Navigate to /slow_api, fill #delay with "0", fill #fail with "2", and uncheck #retry.', async () => {
      await page.goto('/slow_api');
      const delay = page.locator('#delay');
      const fail = page.locator('#fail');
      const retry = page.locator('#retry');
      await delay.fill('0');
      await fail.fill('2');
      await retry.uncheck();

      // expect: #retry is unchecked, #delay value is "0", #fail value is "2".
      await expect(retry).not.toBeChecked();
      await expect(delay).toHaveValue('0');
      await expect(fail).toHaveValue('2');
    });

    await test.step('Register listeners for /slow_api/data requests, click "Call the API" and wait for the call to finish.', async () => {
      requests = [];
      page.on('request', (request) => {
        if (request.url().includes('/slow_api/data')) {
          requests.push(request.url());
        }
      });
      const responsePromise = page.waitForResponse(
        (response) => response.url().includes('/slow_api/data'),
        { timeout: 10000 },
      );
      const button = page.locator('#call-api');
      statusText = page.locator('#status-text');
      attemptItems = page.locator('#attempts li');

      await button.click();

      // expect: #status-text shows "Loading (attempt 1)..." while in flight and #call-api is disabled.
      await expect(statusText).toHaveText('Loading (attempt 1)...');
      await expect(button).toBeDisabled();

      const response = await responsePromise;

      // expect: Exactly one request to /slow_api/data is made, with attempt=1.
      expect(requests).toHaveLength(1);
      expect(new URL(requests[0]).searchParams.get('attempt')).toBe('1');

      // expect: The response status is 500 with body {"error":"Attempt 1 failed with 500"}.
      expect(response.status()).toBe(500);
      expect(await response.json()).toEqual({ error: 'Attempt 1 failed with 500' });

      // expect: #status-text becomes "Gave up after 1 attempt (last status 500)" (singular "attempt").
      await expect(statusText).toHaveText('Gave up after 1 attempt (last status 500)', {
        timeout: 10000,
      });

      // expect: #attempts contains exactly one item "500: Attempt 1 failed with 500".
      await expect(attemptItems).toHaveText(['500: Attempt 1 failed with 500']);

      // expect: #call-api is enabled again.
      await expect(button).toBeEnabled();
    });

    await test.step('Wait an additional ~1.5 seconds.', async () => {
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: request stays in flight / no follow-up request
      await page.waitForTimeout(1500);

      // expect: No retry request is sent (total requests to /slow_api/data remains 1).
      expect(requests).toHaveLength(1);

      // expect: #status-text and #attempts are unchanged.
      await expect(statusText).toHaveText('Gave up after 1 attempt (last status 500)');
      await expect(attemptItems).toHaveCount(1);
      await expect(attemptItems).toHaveText(['500: Attempt 1 failed with 500']);
    });
  });
});
