// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From default-call-and-repeat.spec.ts
test.describe('default-call-and-repeat', () => {
  test.describe('Page state and successful calls', () => {
    test('@regression Default call succeeds and a second call resets the attempts list', async ({
      page,
    }) => {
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
});

// From delay-step-and-empty.spec.ts
test.describe('delay-step-and-empty', () => {
  test.describe('Validation and boundaries', () => {
    test('@regression Step-mismatched delay is blocked; empty delay is submitted as zero', async ({
      page,
    }) => {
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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Page state and successful calls', () => {
    test('@regression Initial page state', async ({ page }) => {
      let apiRequests: string[];

      await test.step('Navigate to https://the-internet.herokuapp.com/slow_api, registering a request listener for URLs containing /slow_api...', async () => {
        apiRequests = [];
        page.on('request', (request) => {
          if (request.url().includes('/slow_api/data')) {
            apiRequests.push(request.url());
          }
        });

        const mainResponse = await page.goto('/slow_api');

        // expect: The main response status is 200.
        expect(mainResponse?.status()).toBe(200);

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Slow & Failing API" is visible.
        await expect(
          page.getByRole('heading', { name: 'Slow & Failing API', level: 3 }),
        ).toBeVisible();

        // expect: The explanatory paragraph mentioning "up to 3 more times, 1 second apart" and statuses 429, 500 and 503 is visible.
        const paragraph = page.locator('#content .example > p').first();
        await expect(paragraph).toBeVisible();
        await expect(paragraph).toContainText('up to 3 more times, 1 second apart');
        await expect(paragraph).toContainText('429, 500 or 503');
      });

      await test.step('Inspect the #api-options form controls and their labels.', async () => {
        // expect: Label "Delay before each answer (ms, up to 5000)" is associated with #delay.
        const delayLabel = page.getByLabel('Delay before each answer (ms, up to 5000)');
        await expect(delayLabel).toHaveAttribute('id', 'delay');

        // expect: #delay is a number input with value "1000", min "0", max "5000" and step "500".
        const delay = page.locator('#delay');
        await expect(delay).toHaveAttribute('type', 'number');
        await expect(delay).toHaveValue('1000');
        await expect(delay).toHaveAttribute('min', '0');
        await expect(delay).toHaveAttribute('max', '5000');
        await expect(delay).toHaveAttribute('step', '500');

        // expect: Label "How many attempts fail (0 to 5)" is associated with #fail.
        const failLabel = page.getByLabel('How many attempts fail (0 to 5)');
        await expect(failLabel).toHaveAttribute('id', 'fail');

        // expect: #fail is a number input with value "0", min "0" and max "5".
        const fail = page.locator('#fail');
        await expect(fail).toHaveAttribute('type', 'number');
        await expect(fail).toHaveValue('0');
        await expect(fail).toHaveAttribute('min', '0');
        await expect(fail).toHaveAttribute('max', '5');

        // expect: Label "Error status" is associated with #status.
        const statusLabel = page.getByLabel('Error status');
        await expect(statusLabel).toHaveAttribute('id', 'status');

        // expect: #status has value "500" and exactly three options: 500 "500 Internal Server Error", 503 "503 Service Unavailable", 429 "429 Too Many Requests".
        const status = page.locator('#status');
        await expect(status).toHaveValue('500');
        const options = status.locator('option');
        await expect(options).toHaveCount(3);
        expect(
          await options.evaluateAll((els) =>
            els.map((el) => ({
              value: (el as HTMLOptionElement).value,
              text: el.textContent?.trim(),
            })),
          ),
        ).toEqual([
          { value: '500', text: '500 Internal Server Error' },
          { value: '503', text: '503 Service Unavailable' },
          { value: '429', text: '429 Too Many Requests' },
        ]);

        // expect: Checkbox #retry is checked and its label reads "Retry on errors".
        await expect(page.locator('#retry')).toBeChecked();
        await expect(page.locator('label[for="retry"]')).toHaveText('Retry on errors');

        // expect: Button #call-api is visible, enabled and reads "Call the API".
        const button = page.locator('#call-api');
        await expect(button).toBeVisible();
        await expect(button).toBeEnabled();
        await expect(button).toHaveText('Call the API');
      });

      await test.step('Inspect the status and results area.', async () => {
        // expect: #status-text has role="status" and text "Not called yet".
        const statusText = page.locator('#status-text');
        await expect(statusText).toHaveAttribute('role', 'status');
        await expect(statusText).toHaveText('Not called yet');

        // expect: #attempts is an empty ordered list with zero li items.
        const attempts = page.locator('#attempts');
        expect(await attempts.evaluate((el) => el.tagName)).toBe('OL');
        await expect(attempts.locator('li')).toHaveCount(0);

        // expect: No request to /slow_api/data has been made.
        expect(apiRequests).toHaveLength(0);
      });
    });
  });
});

// From max-delay-and-reload.spec.ts
test.describe('max-delay-and-reload', () => {
  test.describe('Validation and boundaries', () => {
    test('@regression Maximum delay is honoured and reload restores defaults', async ({ page }) => {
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
});

// From out-of-range-validation.spec.ts
test.describe('out-of-range-validation', () => {
  test.describe('Validation and boundaries', () => {
    test('@regression Out-of-range delay and fail values block submission', async ({ page }) => {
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
});

// From retry-disabled-gives-up.spec.ts
test.describe('retry-disabled-gives-up', () => {
  test.describe('Retries on failure', () => {
    test('@regression Retry disabled gives up after the first attempt', async ({ page }) => {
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
});

// From retry-limit-gives-up.spec.ts
test.describe('retry-limit-gives-up', () => {
  test.describe('Retries on failure', () => {
    test('@regression Retries are capped at three: failing five times gives up after four attempts', async ({
      page,
    }) => {
      test.setTimeout(40000);

      let requests: string[];
      let responses: Array<{ url: string; status: number }>;
      let fourthResponsePromise: Promise<import('@playwright/test').Response>;
      let button: import('@playwright/test').Locator;
      let statusText: import('@playwright/test').Locator;
      let attemptItems: import('@playwright/test').Locator;
      let clickTime: number;

      await test.step('Navigate to /slow_api, fill #delay with "0", fill #fail with "5", keep #status "500" and #retry checked.', async () => {
        await page.goto('/slow_api');
        await page.locator('#delay').fill('0');
        await page.locator('#fail').fill('5');

        // expect: #fail value is "5" and valid (max is 5).
        const fail = page.locator('#fail');
        await expect(fail).toHaveValue('5');
        expect(await fail.evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true);
        await expect(page.locator('#status')).toHaveValue('500');
        await expect(page.locator('#retry')).toBeChecked();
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
        fourthResponsePromise = page.waitForResponse(
          (response) =>
            response.url().includes('/slow_api/data') &&
            new URL(response.url()).searchParams.get('attempt') === '4',
          { timeout: 20000 },
        );

        button = page.locator('#call-api');
        statusText = page.locator('#status-text');
        attemptItems = page.locator('#attempts li');
        clickTime = Date.now();
        await button.click();

        const firstResponse = await firstResponsePromise;

        // expect: First response status is 500 and the first attempt item is "500: Attempt 1 failed with 500".
        expect(firstResponse.status()).toBe(500);
        await expect(attemptItems).toHaveCount(1);
        await expect(attemptItems.first()).toHaveText('500: Attempt 1 failed with 500');

        // expect: #status-text shows "Failed with 500, retrying in 1 second..." while waiting for the retry.
        await expect(statusText).toHaveText('Failed with 500, retrying in 1 second...');
      });

      await test.step('Wait for the run to finish (observed ~5.4 s total; allow a 20 s timeout) and record the elapsed time.', async () => {
        await expect(statusText).toHaveText('Gave up after 4 attempts (last status 500)', {
          timeout: 20000,
        });
        const elapsed = Date.now() - clickTime;
        const fourthResponse = await fourthResponsePromise;

        // expect: Exactly 4 requests to /slow_api/data are made, with attempt values 1, 2, 3, 4 in order; each response status is 500.
        expect(requests).toHaveLength(4);
        expect(requests.map((url) => new URL(url).searchParams.get('attempt'))).toEqual([
          '1',
          '2',
          '3',
          '4',
        ]);
        await expect.poll(() => responses.length).toBe(4);
        expect(responses.map((response) => response.status)).toEqual([500, 500, 500, 500]);
        expect(fourthResponse.status()).toBe(500);

        // expect: #attempts contains exactly four items in order.
        await expect(attemptItems).toHaveText([
          '500: Attempt 1 failed with 500',
          '500: Attempt 2 failed with 500',
          '500: Attempt 3 failed with 500',
          '500: Attempt 4 failed with 500',
        ]);

        // expect: #status-text becomes "Gave up after 4 attempts (last status 500)".
        await expect(statusText).toHaveText('Gave up after 4 attempts (last status 500)');

        // expect: The elapsed time is at least ~3000 ms (three 1-second retry waits).
        expect(elapsed).toBeGreaterThanOrEqual(3000);

        // expect: #call-api is enabled again.
        await expect(button).toBeEnabled();
      });

      await test.step('Wait an additional ~1.5 seconds.', async () => {
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: request stays in flight / no follow-up request
        await page.waitForTimeout(1500);

        // expect: No fifth request is made (total remains 4) and the status text is unchanged.
        expect(requests).toHaveLength(4);
        await expect(statusText).toHaveText('Gave up after 4 attempts (last status 500)');
      });
    });
  });
});

// From retry-recovers-429.spec.ts
test.describe('retry-recovers-429', () => {
  test.describe('Retries on failure', () => {
    test('@regression Too Many Requests (429) exposes Retry-After and recovers on the third attempt', async ({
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
});

// From retry-recovers-503.spec.ts
test.describe('retry-recovers-503', () => {
  test.describe('Retries on failure', () => {
    test('@regression Service Unavailable (503) recovers on the fourth attempt', async ({
      page,
    }) => {
      test.setTimeout(40000);

      let requests: string[];
      let responses: Array<{ url: string; status: number }>;
      let fourthResponsePromise: Promise<import('@playwright/test').Response>;
      let button: import('@playwright/test').Locator;
      let statusText: import('@playwright/test').Locator;
      let attemptItems: import('@playwright/test').Locator;

      await test.step('Navigate to /slow_api, fill #delay with "0", fill #fail with "3" and select "503" in #status.', async () => {
        await page.goto('/slow_api');
        await page.locator('#delay').fill('0');
        await page.locator('#fail').fill('3');
        await page.locator('#status').selectOption('503');

        // expect: #fail value is "3" and valid.
        const fail = page.locator('#fail');
        await expect(fail).toHaveValue('3');
        expect(await fail.evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true);

        // expect: #status value is "503".
        await expect(page.locator('#status')).toHaveValue('503');
      });

      await test.step('Click "Call the API" and wait for the first response.', async () => {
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
        fourthResponsePromise = page.waitForResponse(
          (response) =>
            response.url().includes('/slow_api/data') &&
            new URL(response.url()).searchParams.get('attempt') === '4',
          { timeout: 20000 },
        );

        button = page.locator('#call-api');
        statusText = page.locator('#status-text');
        attemptItems = page.locator('#attempts li');
        await button.click();
        const firstResponse = await firstResponsePromise;

        // expect: First response status is 503 with body {"error":"Attempt 1 failed with 503"}.
        expect(firstResponse.status()).toBe(503);
        expect(await firstResponse.json()).toEqual({ error: 'Attempt 1 failed with 503' });

        // expect: First attempt item is "503: Attempt 1 failed with 503".
        await expect(attemptItems).toHaveCount(1);
        await expect(attemptItems.first()).toHaveText('503: Attempt 1 failed with 503');

        // expect: #status-text shows "Failed with 503, retrying in 1 second...".
        await expect(statusText).toHaveText('Failed with 503, retrying in 1 second...');
      });

      await test.step('Wait for the run to finish (observed ~5.0 s; allow a 20 s timeout).', async () => {
        await expect(statusText).toHaveText('Data loaded on attempt 4', { timeout: 20000 });
        const fourthResponse = await fourthResponsePromise;
        expect(fourthResponse.status()).toBe(200);

        // expect: Four requests are made with attempt=1..4; the first three responses are 503 and the fourth is 200.
        expect(requests).toHaveLength(4);
        expect(requests.map((url) => new URL(url).searchParams.get('attempt'))).toEqual([
          '1',
          '2',
          '3',
          '4',
        ]);
        await expect.poll(() => responses.length).toBe(4);
        expect(responses.map((response) => response.status)).toEqual([503, 503, 503, 200]);

        // expect: #attempts contains exactly the four expected items in order.
        await expect(attemptItems).toHaveText([
          '503: Attempt 1 failed with 503',
          '503: Attempt 2 failed with 503',
          '503: Attempt 3 failed with 503',
          '200: Data loaded on attempt 4',
        ]);

        // expect: #status-text becomes "Data loaded on attempt 4".
        await expect(statusText).toHaveText('Data loaded on attempt 4');

        // expect: #call-api is enabled again.
        await expect(button).toBeEnabled();
      });
    });
  });
});

// From retry-then-succeed.spec.ts
test.describe('retry-then-succeed', () => {
  test.describe('Retries on failure', () => {
    test('@regression Fail once then succeed with retry enabled', async ({ page }) => {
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
});
