// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From csp-violation.spec.ts
test.describe('csp-violation', () => {
  test.describe('Console messages, JavaScript errors, CSP and reset', () => {
    test('@regression CSP violation appends the image and logs the violation', async ({ page }) => {
      let consoleMessages: { type: string; text: string }[];
      let pageErrors: Error[];

      await test.step('Navigate to /network_console and start collecting console messages and `pageerror` events.', async () => {
        consoleMessages = [];
        pageErrors = [];
        page.on('console', (message) =>
          consoleMessages.push({ type: message.type(), text: message.text() }),
        );
        page.on('pageerror', (error) => pageErrors.push(error));
        await page.goto('/network_console');

        // expect: `#event-log` contains zero `<img>` elements.
        await expect(page.locator('#event-log img')).toHaveCount(0);
      });

      await test.step('Click `#csp-violation` ("Cause a CSP violation").', async () => {
        await page.locator('#csp-violation').click();

        // expect: `#event-log` gains one `<img>` element (the report-only policy does not block it), with `src` starting with `data:image/gif;base64,R0lGODlhAQABAAAAACw=`.
        const image = page.locator('#event-log img');
        await expect(image).toHaveCount(1);
        const src = await image.getAttribute('src');
        expect(src?.startsWith('data:image/gif;base64,R0lGODlhAQABAAAAACw=')).toBe(true);

        // expect: The event log has one item with class `csp-violation` and exact text `CSP violation: img-src (data)`.
        const items = page.locator('#event-log li');
        await expect(items).toHaveCount(1);
        await expect(items.first()).toHaveClass('csp-violation');
        await expect(items.first()).toHaveText('CSP violation: img-src (data)');
      });

      await test.step('Inspect the captured console messages.', async () => {
        const cspMessages = () =>
          consoleMessages.filter(
            (msg) =>
              msg.type === 'info' &&
              msg.text.includes('data:image/gif;base64,R0lGODlhAQABAAAAACw=') &&
              msg.text.includes('Content Security Policy') &&
              msg.text.includes("img-src 'self'") &&
              msg.text.includes('report-only'),
          );

        // expect: An `info` console message is captured that contains `data:image/gif;base64,R0lGODlhAQABAAAAACw=`, `Content Security Policy`, `img-src 'self'`, and `report-only`.
        await expect.poll(() => cspMessages().length).toBeGreaterThanOrEqual(1);

        // expect: No `pageerror` is emitted.
        expect(pageErrors).toHaveLength(0);

        // expect: The image is present in the DOM immediately after the click and the page remains interactive.
        await expect(page.locator('#event-log img')).toHaveCount(1);
        await expect(page.locator('#log-console')).toBeEnabled();
      });
    });
  });
});

// From event-log-order.spec.ts
test.describe('event-log-order', () => {
  test.describe('Network events and event log', () => {
    test('@regression Different buttons accumulate event log entries in click order', async ({
      page,
    }) => {
      let items: import('@playwright/test').Locator;

      await test.step('Navigate to /network_console.', async () => {
        await page.goto('/network_console');

        // expect: `#event-log` is empty.
        await expect(page.locator('#event-log li')).toHaveCount(0);
      });

      await test.step('Register a response listener for `/network_console/data`, click `#fetch-json`, and await the `li.fetch-json` item.', async () => {
        await Promise.all([
          page.waitForResponse((response) => response.url().includes('/network_console/data')),
          page.locator('#fetch-json').click(),
        ]);
        await expect(page.locator('#event-log li.fetch-json')).toHaveCount(1);

        // expect: `#event-log` has one item with class `fetch-json` and text `Fetched JSON: {"fruit":"apple","count":3}`.
        items = page.locator('#event-log li');
        await expect(items).toHaveCount(1);
        await expect(items.nth(0)).toHaveClass('fetch-json');
        await expect(items.nth(0)).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');
      });

      await test.step('Click `#log-console` and await the `li.log-console` item.', async () => {
        await page.locator('#log-console').click();
        await expect(page.locator('#event-log li.log-console')).toHaveCount(1);

        // expect: `#event-log` has two items; the second has class `log-console` and exact text `Logged a message, a warning and an error`.
        await expect(items).toHaveCount(2);
        await expect(items.nth(1)).toHaveClass('log-console');
        await expect(items.nth(1)).toHaveText('Logged a message, a warning and an error');
      });

      await test.step('Click `#csp-violation` and await the `li.csp-violation` item.', async () => {
        await page.locator('#csp-violation').click();
        await expect(page.locator('#event-log li.csp-violation')).toHaveCount(1);

        // expect: `#event-log` has three items with classes `fetch-json`, `log-console`, `csp-violation` in that DOM order.
        await expect(items).toHaveCount(3);
        expect(await items.evaluateAll((els) => els.map((el) => el.className))).toEqual([
          'fetch-json',
          'log-console',
          'csp-violation',
        ]);

        // expect: The third item has exact text `CSP violation: img-src (data)`.
        await expect(items.nth(2)).toHaveText('CSP violation: img-src (data)');
      });
    });
  });
});

// From fetch-error-500.spec.ts
test.describe('fetch-error-500', () => {
  test.describe('Network events and event log', () => {
    test('@regression Failing request (HTTP 500) is logged without a page error', async ({
      page,
    }) => {
      let pageErrors: Error[];
      let consoleMessages: { type: string; text: string }[];

      await test.step("Navigate to /network_console and start collecting `page.on('pageerror')` events and console messages.", async () => {
        pageErrors = [];
        consoleMessages = [];
        page.on('pageerror', (error) => pageErrors.push(error));
        page.on('console', (message) =>
          consoleMessages.push({ type: message.type(), text: message.text() }),
        );
        await page.goto('/network_console');

        // expect: `#event-log` is empty.
        await expect(page.locator('#event-log li')).toHaveCount(0);
      });

      await test.step('Register a response listener for `/status_codes/500`, then click `#fetch-error` ("Request that fails (500)").', async () => {
        const requestPromise = page.waitForRequest((request) =>
          request.url().includes('/status_codes/500'),
        );
        const responsePromise = page.waitForResponse((response) =>
          response.url().includes('/status_codes/500'),
        );
        await page.locator('#fetch-error').click();
        const request = await requestPromise;
        const response = await responsePromise;

        // expect: A `GET` request is made to `https://the-internet.herokuapp.com/status_codes/500`.
        expect(request.method()).toBe('GET');
        expect(request.url()).toBe(fullUrl('/status_codes/500'));

        // expect: The response status is 500.
        expect(response.status()).toBe(500);
      });

      await test.step('Wait for the event log to update.', async () => {
        const items = page.locator('#event-log li');
        await expect(items).toHaveCount(1);

        // expect: `#event-log` has exactly one item with class `fetch-error` and exact text `Request failed with status 500`.
        await expect(items.first()).toHaveClass('fetch-error');
        await expect(items.first()).toHaveText('Request failed with status 500');

        // expect: The captured console includes an error containing `500` (e.g. `Failed to load resource: the server responded with a status of 500 ()`).
        await expect
          .poll(() =>
            consoleMessages.some((msg) => msg.type === 'error' && msg.text.includes('500')),
          )
          .toBe(true);

        // expect: No `pageerror` event was emitted for this action.
        expect(pageErrors).toHaveLength(0);

        // expect: The page remains interactive and responsive to further actions.
        await page.locator('#log-console').click();
        await expect(page.locator('#event-log li.log-console')).toHaveCount(1);
        await expect(page.locator('#event-log li.log-console')).toHaveText(
          'Logged a message, a warning and an error',
        );
      });
    });
  });
});

// From fetch-json-repeated.spec.ts
test.describe('fetch-json-repeated', () => {
  test.describe('Network events and event log', () => {
    test('@regression Repeated fetches append one log entry per click', async ({ page }) => {
      let items: import('@playwright/test').Locator;

      await test.step('Navigate to /network_console.', async () => {
        await page.goto('/network_console');

        // expect: `#event-log` has zero items.
        await expect(page.locator('#event-log li')).toHaveCount(0);
      });

      await test.step('Wait for `/network_console/data` and click "Fetch JSON"; wait for the next `/network_console/data` response and click...', async () => {
        const waitData = () =>
          page.waitForResponse((response) => response.url().includes('/network_console/data'));
        const [firstResponse] = await Promise.all([
          waitData(),
          page.locator('#fetch-json').click(),
        ]);
        const [secondResponse] = await Promise.all([
          waitData(),
          page.locator('#fetch-json').click(),
        ]);

        // expect: Two data requests complete with status 200.
        expect(firstResponse.status()).toBe(200);
        expect(secondResponse.status()).toBe(200);

        // expect: `#event-log` has exactly two `<li>` items.
        items = page.locator('#event-log li');
        await expect(items).toHaveCount(2);
      });

      await test.step('Inspect both list items.', async () => {
        // expect: Both items have class `fetch-json`.
        await expect(items.nth(0)).toHaveClass('fetch-json');
        await expect(items.nth(1)).toHaveClass('fetch-json');

        // expect: Both items have the exact text `Fetched JSON: {"fruit":"apple","count":3}`.
        await expect(items.nth(0)).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');
        await expect(items.nth(1)).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');
      });
    });
  });
});

// From fetch-json.spec.ts
test.describe('fetch-json', () => {
  test.describe('Network events and event log', () => {
    test('@regression Fetch JSON sends a request and logs the parsed response', async ({
      page,
    }) => {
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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Network events and event log', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/network_console and keep the main response.', async () => {
        const response = await page.goto('/network_console');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: The document title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Network & Console" is visible.
        await expect(
          page.getByRole('heading', { name: 'Network & Console', level: 3 }),
        ).toBeVisible();

        // expect: The response header `content-security-policy-report-only` contains `img-src 'self'`.
        const headers = response?.headers() ?? {};
        expect(headers['content-security-policy-report-only']).toContain("img-src 'self'");
      });

      await test.step('Inspect the five buttons.', async () => {
        const buttons = [
          { id: '#fetch-json', label: 'Fetch JSON' },
          { id: '#fetch-error', label: 'Request that fails (500)' },
          { id: '#log-console', label: 'Log to the console' },
          { id: '#throw-error', label: 'Throw a JavaScript error' },
          { id: '#csp-violation', label: 'Cause a CSP violation' },
        ];

        // expect: `#fetch-json` has text "Fetch JSON".
        await expect(page.locator('#fetch-json')).toHaveText('Fetch JSON');

        // expect: `#fetch-error` has text "Request that fails (500)".
        await expect(page.locator('#fetch-error')).toHaveText('Request that fails (500)');

        // expect: `#log-console` has text "Log to the console".
        await expect(page.locator('#log-console')).toHaveText('Log to the console');

        // expect: `#throw-error` has text "Throw a JavaScript error".
        await expect(page.locator('#throw-error')).toHaveText('Throw a JavaScript error');

        // expect: `#csp-violation` has text "Cause a CSP violation".
        await expect(page.locator('#csp-violation')).toHaveText('Cause a CSP violation');

        // expect: All five buttons are visible and enabled.
        for (const { id, label } of buttons) {
          const button = page.locator(id);
          await expect(button, id).toHaveText(label);
          await expect(button, id).toBeVisible();
          await expect(button, id).toBeEnabled();
        }
      });

      await test.step('Inspect the event log.', async () => {
        const eventLog = page.locator('ul#event-log');

        // expect: `ul#event-log` is present.
        await expect(eventLog).toBeAttached();

        // expect: `#event-log` has zero `<li>` children.
        await expect(eventLog.locator('li')).toHaveCount(0);

        // expect: The explanatory paragraph mentioning `Content-Security-Policy-Report-Only: img-src 'self'` is visible.
        await expect(
          page
            .locator('p')
            .filter({ hasText: "Content-Security-Policy-Report-Only: img-src 'self'" }),
        ).toBeVisible();
      });
    });
  });
});

// From log-to-console.spec.ts
test.describe('log-to-console', () => {
  test.describe('Console messages, JavaScript errors, CSP and reset', () => {
    test('@regression Log to the console emits log, warning and error messages', async ({
      page,
    }) => {
      let consoleMessages: { type: string; text: string }[];
      let button: import('@playwright/test').Locator;

      await test.step("Navigate to /network_console and attach a `page.on('console')` listener before clicking.", async () => {
        consoleMessages = [];
        page.on('console', (message) =>
          consoleMessages.push({ type: message.type(), text: message.text() }),
        );
        await page.goto('/network_console');

        // expect: The "Log to the console" button is visible.
        button = page.locator('#log-console');
        await expect(button).toBeVisible();
      });

      await test.step('Click `#log-console`.', async () => {
        await button.click();

        // expect: The page appends one item with class `log-console` and exact text `Logged a message, a warning and an error`.
        const item = page.locator('#event-log li.log-console');
        await expect(item).toHaveCount(1);
        await expect(item).toHaveText('Logged a message, a warning and an error');
      });

      await test.step('Filter the captured console messages to those starting with `the-internet:` and assert their order and types.', async () => {
        await expect
          .poll(() => consoleMessages.filter((msg) => msg.text.startsWith('the-internet:')).length)
          .toBe(3);
        const relevant = consoleMessages.filter((msg) => msg.text.startsWith('the-internet:'));

        // expect: There are exactly three such messages.
        expect(relevant).toHaveLength(3);

        // expect: First: type `log`, text `the-internet: a log message`.
        expect(relevant[0]).toEqual({ type: 'log', text: 'the-internet: a log message' });

        // expect: Second: type `warning`, text `the-internet: a warning`.
        expect(relevant[1]).toEqual({ type: 'warning', text: 'the-internet: a warning' });

        // expect: Third: type `error`, text `the-internet: an error message`.
        expect(relevant[2]).toEqual({ type: 'error', text: 'the-internet: an error message' });
      });
    });
  });
});

// From reload-clears-log.spec.ts
test.describe('reload-clears-log', () => {
  test.describe('Console messages, JavaScript errors, CSP and reset', () => {
    test('@regression Reloading clears the event log and restores the initial page', async ({
      page,
    }) => {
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
});

// From throw-error.spec.ts
test.describe('throw-error', () => {
  test.describe('Console messages, JavaScript errors, CSP and reset', () => {
    test('@regression Throwing a JavaScript error raises pageerror and logs an uncaught error', async ({
      page,
    }) => {
      let pageErrors: Error[];
      let items: import('@playwright/test').Locator;

      await test.step('Navigate to /network_console and start collecting `pageerror` events and console messages before any click.', async () => {
        pageErrors = [];
        const consoleMessages: { type: string; text: string }[] = [];
        page.on('pageerror', (error) => pageErrors.push(error));
        page.on('console', (message) =>
          consoleMessages.push({ type: message.type(), text: message.text() }),
        );
        await page.goto('/network_console');

        // expect: `#event-log` is empty.
        await expect(page.locator('#event-log li')).toHaveCount(0);

        // expect: No `pageerror` has been recorded yet.
        expect(pageErrors).toHaveLength(0);
      });

      await test.step('Click `#throw-error` ("Throw a JavaScript error").', async () => {
        const errorPromise = page.waitForEvent('pageerror');
        await page.locator('#throw-error').click();
        const pageError = await errorPromise;

        // expect: A `pageerror` event is emitted asynchronously with error name `Error` and message `the-internet: thrown on purpose`.
        expect(pageError.name).toBe('Error');
        expect(pageError.message).toBe('the-internet: thrown on purpose');
      });

      await test.step('Wait for the event log item.', async () => {
        items = page.locator('#event-log li');
        await expect(items).toHaveCount(1);

        // expect: `#event-log` has exactly one item with class `throw-error`.
        await expect(items.first()).toHaveClass('throw-error');

        // expect: Its exact text is `Uncaught error: Uncaught Error: the-internet: thrown on purpose`.
        await expect(items.first()).toHaveText(
          'Uncaught error: Uncaught Error: the-internet: thrown on purpose',
        );
      });

      await test.step('Verify the page still works afterwards by waiting for `/network_console/data` and clicking `#fetch-json`.', async () => {
        await Promise.all([
          page.waitForResponse((response) => response.url().includes('/network_console/data')),
          page.locator('#fetch-json').click(),
        ]);

        // expect: A second item with class `fetch-json` and text `Fetched JSON: {"fruit":"apple","count":3}` is appended.
        await expect(items).toHaveCount(2);
        await expect(items.nth(1)).toHaveClass('fetch-json');
        await expect(items.nth(1)).toHaveText('Fetched JSON: {"fruit":"apple","count":3}');

        // expect: No additional `pageerror` is emitted.
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: no additional pageerror
        await page.waitForTimeout(250);
        expect(pageErrors).toHaveLength(1);
      });
    });
  });
});
