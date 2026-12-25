// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and boundaries', () => {
  test('Out-of-range delay and fail values block submission', async ({ page }) => {
    let requests: string[];
    let delay: import('@playwright/test').Locator;
    let fail: import('@playwright/test').Locator;
    let statusText: import('@playwright/test').Locator;
    let attemptItems: import('@playwright/test').Locator;
    let button: import('@playwright/test').Locator;

    await test.step('Navigate to /slow_api, register listeners for /slow_api/data requests, fill #delay with "6000" and click "Call the API".', async () => {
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

      await delay.fill('6000');
      await button.click();

      // expect: #delay value is "6000".
      await expect(delay).toHaveValue('6000');

      // expect: #delay validity has valid=false and rangeOverflow=true.
      const delayOverflow = await delay.evaluate((el: HTMLInputElement) => ({
        valid: el.validity.valid,
        rangeOverflow: el.validity.rangeOverflow,
        message: el.validationMessage,
      }));
      expect(delayOverflow.valid).toBe(false);
      expect(delayOverflow.rangeOverflow).toBe(true);

      // expect: #delay validationMessage is "Value must be less than or equal to 5000.".
      expect(delayOverflow.message).toBe('Value must be less than or equal to 5000.');

      // expect: No request to /slow_api/data is made; #status-text stays "Not called yet"; #attempts stays empty; #call-api remains enabled.
      expect(requests).toHaveLength(0);
      await expect(statusText).toHaveText('Not called yet');
      await expect(attemptItems).toHaveCount(0);
      await expect(button).toBeEnabled();
    });

    await test.step('Fill #delay with "1000" (valid) and fill #fail with "6", then click "Call the API".', async () => {
      await delay.fill('1000');
      await fail.fill('6');
      await button.click();

      // expect: #fail validity has valid=false and rangeOverflow=true; validationMessage is "Value must be less than or equal to 5.".
      const failOverflow = await fail.evaluate((el: HTMLInputElement) => ({
        valid: el.validity.valid,
        rangeOverflow: el.validity.rangeOverflow,
        message: el.validationMessage,
      }));
      expect(failOverflow.valid).toBe(false);
      expect(failOverflow.rangeOverflow).toBe(true);
      expect(failOverflow.message).toBe('Value must be less than or equal to 5.');

      // expect: No request is made; #status-text stays "Not called yet"; #attempts stays empty.
      expect(requests).toHaveLength(0);
      await expect(statusText).toHaveText('Not called yet');
      await expect(attemptItems).toHaveCount(0);
    });

    await test.step('Fill #fail with "0" (valid) and fill #delay with "-100", then click "Call the API".', async () => {
      await fail.fill('0');
      await delay.fill('-100');
      await button.click();

      // expect: #delay validity has valid=false and rangeUnderflow=true; validationMessage is "Value must be greater than or equal to 0.".
      const delayUnderflow = await delay.evaluate((el: HTMLInputElement) => ({
        valid: el.validity.valid,
        rangeUnderflow: el.validity.rangeUnderflow,
        message: el.validationMessage,
      }));
      expect(delayUnderflow.valid).toBe(false);
      expect(delayUnderflow.rangeUnderflow).toBe(true);
      expect(delayUnderflow.message).toBe('Value must be greater than or equal to 0.');

      // expect: No request is made; #status-text stays "Not called yet"; #attempts stays empty.
      expect(requests).toHaveLength(0);
      await expect(statusText).toHaveText('Not called yet');
      await expect(attemptItems).toHaveCount(0);
    });

    await test.step('Restore #delay to "1000" (with #fail "0"), then click "Call the API".', async () => {
      await delay.fill('1000');
      await button.click();

      // expect: A request is made and #status-text transitions through "Loading (attempt 1)..." to "Data loaded on attempt 1" (allow a generous timeout).
      await expect(statusText).toHaveText('Loading (attempt 1)...');
      await expect(statusText).toHaveText('Data loaded on attempt 1', { timeout: 10000 });
      expect(requests).toHaveLength(1);
      expect(new URL(requests[0]).search).toBe('?delay=1000&fail=0&status=500&attempt=1');

      // expect: #attempts contains exactly one item "200: Data loaded on attempt 1".
      await expect(attemptItems).toHaveText(['200: Data loaded on attempt 1']);
    });
  });
});
