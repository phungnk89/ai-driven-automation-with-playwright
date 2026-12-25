// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Retries on failure', () => {
  test('Too Many Requests (429) exposes Retry-After and recovers on the third attempt', async ({
    page,
  }) => {
    test.setTimeout(40000);

    let requests: string[];
    let responses: Array<{ url: string; status: number }>;
    let button: import('@playwright/test').Locator;
    let statusText: import('@playwright/test').Locator;
    let attemptItems: import('@playwright/test').Locator;

    await test.step('Navigate to /slow_api, fill #delay with "0", fill #fail with "2" and select "429" in #status.', async () => {
      await page.goto('/slow_api');
      await page.locator('#delay').fill('0');
      await page.locator('#fail').fill('2');
      await page.locator('#status').selectOption('429');

      // expect: #status value is "429" and the selected option label is "429 Too Many Requests".
      await expect(page.locator('#status')).toHaveValue('429');
      await expect(page.locator('#status option:checked')).toHaveText('429 Too Many Requests');
    });

    await test.step('Click "Call the API" and wait for the first /slow_api/data response.', async () => {
      requests = [];
      responses = [];
      page.on('request', (request) => {
        if (request.url().includes('/slow_api/data')) {
          requests.push(request.url());
        }
      });
      page.on('response', (response) => {
        if (response.url().includes('/slow_api/data')) {
          responses.push({ url: response.url(), status: response.status() });
        }
      });

      const firstResponsePromise = page.waitForResponse(
        (response) =>
          response.url().includes('/slow_api/data') &&
          new URL(response.url()).searchParams.get('attempt') === '1',
        { timeout: 10000 },
      );

      button = page.locator('#call-api');
      statusText = page.locator('#status-text');
      attemptItems = page.locator('#attempts li');
      await button.click();
      const firstResponse = await firstResponsePromise;

      // expect: First response status is 429.
      expect(firstResponse.status()).toBe(429);

      // expect: The 429 response includes header retry-after with value "1".
      expect(firstResponse.headers()['retry-after']).toBe('1');

      // expect: Response body is {"error":"Attempt 1 failed with 429"}.
      expect(await firstResponse.json()).toEqual({ error: 'Attempt 1 failed with 429' });

      // expect: #attempts first item is "429: Attempt 1 failed with 429".
      await expect(attemptItems).toHaveCount(1);
      await expect(attemptItems.first()).toHaveText('429: Attempt 1 failed with 429');

      // expect: #status-text shows "Failed with 429, retrying in 1 second..." while retrying.
      await expect(statusText).toHaveText('Failed with 429, retrying in 1 second...');
    });

    await test.step('Wait for the run to finish (observed ~4.0 s; allow a 20 s timeout).', async () => {
      await expect(statusText).toHaveText('Data loaded on attempt 3', { timeout: 20000 });

      // expect: Three requests are made with attempt=1, 2, 3; responses are 429, 429, 200.
      expect(requests).toHaveLength(3);
      expect(requests.map((url) => new URL(url).searchParams.get('attempt'))).toEqual([
        '1',
        '2',
        '3',
      ]);
      await expect.poll(() => responses.length).toBe(3);
      expect(responses.map((response) => response.status)).toEqual([429, 429, 200]);

      // expect: #attempts contains exactly three items: "429: Attempt 1 failed with 429", "429: Attempt 2 failed with 429", "200: Data loaded on attempt 3".
      await expect(attemptItems).toHaveText([
        '429: Attempt 1 failed with 429',
        '429: Attempt 2 failed with 429',
        '200: Data loaded on attempt 3',
      ]);

      // expect: #status-text becomes "Data loaded on attempt 3".
      await expect(statusText).toHaveText('Data loaded on attempt 3');

      // expect: #call-api is enabled again.
      await expect(button).toBeEnabled();
    });
  });
});
