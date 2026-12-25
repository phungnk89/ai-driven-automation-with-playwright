// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and boundaries', () => {
  test('Maximum delay is honoured and reload restores defaults', async ({ page }) => {
    test.setTimeout(40000);

    let delay: import('@playwright/test').Locator;
    let fail: import('@playwright/test').Locator;
    let status: import('@playwright/test').Locator;
    let retry: import('@playwright/test').Locator;
    let statusText: import('@playwright/test').Locator;
    let attemptItems: import('@playwright/test').Locator;
    let button: import('@playwright/test').Locator;
    let clickTime: number;

    await test.step('Navigate to /slow_api, fill #delay with "5000", keep #fail "0", and confirm #delay validity is true (max boundary val...', async () => {
      await page.goto('/slow_api');
      delay = page.locator('#delay');
      fail = page.locator('#fail');
      status = page.locator('#status');
      retry = page.locator('#retry');
      statusText = page.locator('#status-text');
      attemptItems = page.locator('#attempts li');
      button = page.locator('#call-api');

      await delay.fill('5000');

      // expect: #delay value is "5000" and valid.
      await expect(delay).toHaveValue('5000');
      const validity = await delay.evaluate((el: HTMLInputElement) => ({
        valid: el.validity.valid,
        checkValidity: el.checkValidity(),
      }));
      expect(validity.valid).toBe(true);
      expect(validity.checkValidity).toBe(true);
      await expect(fail).toHaveValue('0');
    });

    await test.step('Click "Call the API" and record the click time.', async () => {
      const requestPromise = page.waitForRequest(
        (request) => request.url().includes('/slow_api/data'),
        { timeout: 10000 },
      );
      clickTime = Date.now();
      await button.click();

      // expect: #status-text shows "Loading (attempt 1)..." and #call-api is disabled.
      await expect(statusText).toHaveText('Loading (attempt 1)...');
      await expect(button).toBeDisabled();

      // expect: The request URL contains delay=5000&fail=0&status=500&attempt=1.
      const request = await requestPromise;
      expect(request.method()).toBe('GET');
      expect(new URL(request.url()).search).toBe('?delay=5000&fail=0&status=500&attempt=1');

      // expect: After waiting ~1 second the call is still in flight (#status-text still "Loading (attempt 1)..." and #attempts empty).
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: request stays in flight / no follow-up request
      await page.waitForTimeout(1000);
      await expect(statusText).toHaveText('Loading (attempt 1)...');
      await expect(attemptItems).toHaveCount(0);
      await expect(button).toBeDisabled();
    });

    await test.step('Wait for the call to finish (observed ~5.2–5.5 s total; allow a 20 s timeout).', async () => {
      await expect(statusText).toHaveText('Data loaded on attempt 1', { timeout: 20000 });
      const elapsed = Date.now() - clickTime;

      // expect: Elapsed time from click to completion is at least ~4500 ms.
      expect(elapsed).toBeGreaterThanOrEqual(4500);

      // expect: #status-text becomes "Data loaded on attempt 1".
      await expect(statusText).toHaveText('Data loaded on attempt 1');

      // expect: #attempts contains exactly one item "200: Data loaded on attempt 1".
      await expect(attemptItems).toHaveText(['200: Data loaded on attempt 1']);
    });

    await test.step('Change the form to non-default values (#delay "0", #fail "3", #status "503", uncheck #retry) without submitting, then...', async () => {
      await delay.fill('0');
      await fail.fill('3');
      await status.selectOption('503');
      await retry.uncheck();
      await expect(delay).toHaveValue('0');
      await expect(fail).toHaveValue('3');
      await expect(status).toHaveValue('503');
      await expect(retry).not.toBeChecked();
      await page.reload();

      // expect: After reload #delay value is "1000", #fail value is "0", #status value is "500" and #retry is checked.
      await expect(delay).toHaveValue('1000');
      await expect(fail).toHaveValue('0');
      await expect(status).toHaveValue('500');
      await expect(retry).toBeChecked();

      // expect: #status-text reads "Not called yet", #attempts has zero items, and #call-api is enabled.
      await expect(statusText).toHaveText('Not called yet');
      await expect(attemptItems).toHaveCount(0);
      await expect(button).toBeEnabled();
    });
  });
});
