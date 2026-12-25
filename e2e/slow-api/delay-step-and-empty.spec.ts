// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and boundaries', () => {
  test('Step-mismatched delay is blocked; empty delay is submitted as zero', async ({ page }) => {
    test.setTimeout(60000);
    let requests: string[];
    let delay: import('@playwright/test').Locator;
    let fail: import('@playwright/test').Locator;
    let statusText: import('@playwright/test').Locator;
    let attemptItems: import('@playwright/test').Locator;
    let button: import('@playwright/test').Locator;

    await test.step('Navigate to /slow_api, start tracking /slow_api/data requests, fill #delay with "300" and click "Call the API".', async () => {
      await page.goto('/slow_api');
      requests = [];
      page.on('request', (request) => {
        if (request.url().includes('/slow_api/data')) {
          requests.push(request.url());
        }
      });

      delay = page.locator('#delay');
      fail = page.locator('#fail');
      statusText = page.locator('#status-text');
      attemptItems = page.locator('#attempts li');
      button = page.locator('#call-api');

      await delay.fill('300');
      await button.click();

      // expect: #delay validity has valid=false and stepMismatch=true.
      const stepState = await delay.evaluate((el: HTMLInputElement) => ({
        valid: el.validity.valid,
        stepMismatch: el.validity.stepMismatch,
        message: el.validationMessage,
      }));
      expect(stepState.valid).toBe(false);
      expect(stepState.stepMismatch).toBe(true);

      // expect: #delay validationMessage is "Please enter a valid value. The two nearest valid values are 0 and 500.".
      expect(stepState.message).toBe(
        'Please enter a valid value. The two nearest valid values are 0 and 500.',
      );

      // expect: No request to /slow_api/data is made and #status-text remains "Not called yet".
      expect(requests).toHaveLength(0);
      await expect(statusText).toHaveText('Not called yet');

      // expect: #attempts remains empty and #call-api is enabled.
      await expect(attemptItems).toHaveCount(0);
      await expect(button).toBeEnabled();
    });

    await test.step('Clear #delay (fill with empty string), keep #fail "0", and click "Call the API".', async () => {
      await delay.fill('');
      await expect(fail).toHaveValue('0');
      const requestPromise = page.waitForRequest(
        (request) => request.url().includes('/slow_api/data'),
        { timeout: 25000 },
      );
      await button.click();

      // expect: #delay value is empty and its validity is valid.
      const emptyState = await delay.evaluate((el: HTMLInputElement) => ({
        value: el.value,
        valid: el.validity.valid,
        checkValidity: el.checkValidity(),
      }));
      expect(emptyState.value).toBe('');
      expect(emptyState.valid).toBe(true);
      expect(emptyState.checkValidity).toBe(true);

      // expect: A GET request to /slow_api/data is made with an empty delay parameter (delay=&fail=0&status=500&attempt=1).
      const request = await requestPromise;
      expect(request.method()).toBe('GET');
      expect(new URL(request.url()).search).toBe('?delay=&fail=0&status=500&attempt=1');
      expect(requests).toHaveLength(1);

      // expect: #status-text shows "Loading (attempt 1)..." while in flight and #call-api is disabled.
      await expect(statusText).toHaveText('Loading (attempt 1)...');
      await expect(button).toBeDisabled();

      // expect: The call completes with #status-text "Data loaded on attempt 1" and #attempts exactly ["200: Data loaded on attempt 1"] (allow a generous timeout).
      await expect(statusText).toHaveText('Data loaded on attempt 1', { timeout: 25000 });
      await expect(attemptItems).toHaveText(['200: Data loaded on attempt 1']);

      // expect: #call-api is enabled again.
      await expect(button).toBeEnabled();
    });
  });
});
