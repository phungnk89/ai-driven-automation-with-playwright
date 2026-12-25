// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Retries on failure', () => {
  test('Fail once then succeed with retry enabled', async ({ page }) => {
    let requestLog: Array<{ url: string; time: number }>;
    let responseLog: Array<{ url: string; status: number; time: number }>;
    let secondResponsePromise: Promise<import('@playwright/test').Response>;
    let button: import('@playwright/test').Locator;
    let statusText: import('@playwright/test').Locator;
    let attemptItems: import('@playwright/test').Locator;

    await test.step('Navigate to /slow_api, fill #delay with "500", fill #fail with "1", keep #status at "500" and #retry checked.', async () => {
      await page.goto('/slow_api');
      const delay = page.locator('#delay');
      const fail = page.locator('#fail');
      await delay.fill('500');
      await fail.fill('1');

      // expect: #delay value is "500" and is valid.
      await expect(delay).toHaveValue('500');
      expect(await delay.evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true);

      // expect: #fail value is "1", #status value is "500" and #retry is checked.
      await expect(fail).toHaveValue('1');
      await expect(page.locator('#status')).toHaveValue('500');
      await expect(page.locator('#retry')).toBeChecked();
    });

    await test.step('Click "Call the API", then wait for the first /slow_api/data response.', async () => {
      requestLog = [];
      responseLog = [];
      page.on('request', (request) => {
        if (request.url().includes('/slow_api/data')) {
          requestLog.push({ url: request.url(), time: Date.now() });
        }
      });
      page.on('response', (response) => {
        if (response.url().includes('/slow_api/data')) {
          responseLog.push({ url: response.url(), status: response.status(), time: Date.now() });
        }
      });

      const firstResponsePromise = page.waitForResponse(
        (response) =>
          response.url().includes('/slow_api/data') &&
          new URL(response.url()).searchParams.get('attempt') === '1',
        { timeout: 10000 },
      );
      secondResponsePromise = page.waitForResponse(
        (response) =>
          response.url().includes('/slow_api/data') &&
          new URL(response.url()).searchParams.get('attempt') === '2',
        { timeout: 15000 },
      );

      button = page.locator('#call-api');
      statusText = page.locator('#status-text');
      attemptItems = page.locator('#attempts li');
      await button.click();
      const firstResponse = await firstResponsePromise;

      // expect: First request has attempt=1 with delay=500&fail=1&status=500.
      expect(new URL(firstResponse.url()).search).toBe('?delay=500&fail=1&status=500&attempt=1');

      // expect: First response status is 500 with JSON body {"error":"Attempt 1 failed with 500"}.
      expect(firstResponse.status()).toBe(500);
      expect(await firstResponse.json()).toEqual({ error: 'Attempt 1 failed with 500' });

      // expect: #attempts contains one item "500: Attempt 1 failed with 500".
      await expect(attemptItems).toHaveCount(1);
      await expect(attemptItems).toHaveText(['500: Attempt 1 failed with 500']);

      // expect: During the 1-second retry window #status-text reads "Failed with 500, retrying in 1 second..." and #call-api remains disabled.
      await expect(statusText).toHaveText('Failed with 500, retrying in 1 second...');
      await expect(button).toBeDisabled();
    });

    await test.step('Wait for the second /slow_api/data response (generous timeout, e.g. 15 s).', async () => {
      const secondResponse = await secondResponsePromise;

      // expect: Second request has attempt=2 and is issued roughly 1 second after the first failure.
      expect(new URL(secondResponse.url()).search).toBe('?delay=500&fail=1&status=500&attempt=2');
      const firstAttemptResponse = responseLog.find(
        (entry) => new URL(entry.url).searchParams.get('attempt') === '1',
      );
      const secondAttemptRequest = requestLog.find(
        (entry) => new URL(entry.url).searchParams.get('attempt') === '2',
      );
      expect(firstAttemptResponse).toBeDefined();
      expect(secondAttemptRequest).toBeDefined();
      const retryDelay = (secondAttemptRequest?.time ?? 0) - (firstAttemptResponse?.time ?? 0);
      expect(retryDelay).toBeGreaterThanOrEqual(800);
      expect(retryDelay).toBeLessThan(5000);

      // expect: Second response status is 200 with JSON body {"message":"Data loaded on attempt 2"}.
      expect(secondResponse.status()).toBe(200);
      expect(await secondResponse.json()).toEqual({ message: 'Data loaded on attempt 2' });

      // expect: #status-text becomes "Data loaded on attempt 2".
      await expect(statusText).toHaveText('Data loaded on attempt 2', { timeout: 10000 });

      // expect: #attempts contains exactly two items in order: "500: Attempt 1 failed with 500", "200: Data loaded on attempt 2".
      await expect(attemptItems).toHaveText([
        '500: Attempt 1 failed with 500',
        '200: Data loaded on attempt 2',
      ]);

      // expect: #call-api is enabled again.
      await expect(button).toBeEnabled();
    });
  });
});
