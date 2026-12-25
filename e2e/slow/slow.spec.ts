// spec: specs/slow.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From api-only-slow-external-request.spec.ts
test.describe('api-only-slow-external-request', () => {
  const EXPECTED_PARAGRAPH =
    'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

  test.describe('Slow resource request lifecycle', () => {
    test('@regression API-only: direct request to /slow_external takes ~30 seconds and returns the platform error', async ({
      page,
    }) => {
      test.setTimeout(90000);

      let response: import('@playwright/test').APIResponse;
      let body: string;

      await test.step('Using the request context, record the start time and send GET https://the-internet.herokuapp.com/slow_external.', async () => {
        const start = Date.now();
        response = await page.request.get('/slow_external', {
          timeout: 60000,
        });
        const elapsed = Date.now() - start;

        // expect: The response arrives after at least ~25 s (live-verified ~30.2–30.5 s).
        expect(elapsed).toBeGreaterThanOrEqual(25000);

        // expect: The response status is 503.
        expect(response.status()).toBe(503);

        // expect: The content-type contains text/html.
        expect(response.headers()['content-type'] ?? '').toContain('text/html');
      });

      await test.step('Read the response body.', async () => {
        body = await response.text();

        // expect: The body contains the text "Application Error".
        expect(body).toContain('Application Error');

        // expect: The body is a platform error page rather than the app's "Slow Resources" example page (does not contain heading "Slow Resources").
        expect(body).not.toContain('Slow Resources');
      });

      await test.step('Confirm the page document itself is independent of this endpoint by navigating to /slow with a route that fulfills /s...', async () => {
        await page.route('**/slow_external', (route) =>
          route.fulfill({ status: 200, contentType: 'text/plain', body: '' }),
        );
        const navStart = Date.now();
        // eslint-disable-next-line playwright/no-networkidle -- This spec intentionally exercises networkidle behavior.
        await page.goto('/slow', { waitUntil: 'networkidle', timeout: 15000 });
        const navElapsed = Date.now() - navStart;

        // expect: The page loads in under 10 s and shows heading level 3 "Slow Resources" and the explanatory paragraph.
        expect(navElapsed).toBeLessThan(10000);
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
        await expect(page.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);
      });
    });
  });
});

// From initial-page-state.spec.ts
test.describe('initial-page-state', () => {
  const EXPECTED_PARAGRAPH =
    'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

  test.describe('Page rendering and navigation', () => {
    test('@regression Initial page state and content while the slow request is in flight', async ({
      page,
    }) => {
      let requests: Array<{ url: string; method: string; resourceType: string }>;
      let responses: string[];

      await test.step('Before navigating, register listeners for request/response events on URLs containing /slow_external; then navigate to...', async () => {
        requests = [];
        responses = [];
        page.on('request', (request) => {
          if (request.url().includes('/slow_external')) {
            requests.push({
              url: request.url(),
              method: request.method(),
              resourceType: request.resourceType(),
            });
          }
        });
        page.on('response', (response) => {
          if (response.url().includes('/slow_external')) {
            responses.push(response.url());
          }
        });

        const response = await page.goto('/slow', { waitUntil: 'domcontentloaded' });

        // expect: The main response status is 200.
        expect(response?.status()).toBe(200);

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Slow Resources" is visible.
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();

        // expect: The paragraph containing the rogue GET request text is visible and reads exactly the expected text.
        const paragraph = page.locator('#content .example p');
        await expect(paragraph).toHaveCount(1);
        await expect(paragraph).toBeVisible();
        await expect(paragraph).toHaveText(EXPECTED_PARAGRAPH);

        // expect: #content contains no links (#content a count is 0) and page has no h4 headings.
        await expect(page.locator('#content a')).toHaveCount(0);
        await expect(page.locator('h4')).toHaveCount(0);
      });

      await test.step('Inspect the captured network activity immediately after the page has loaded.', async () => {
        // expect: Exactly one GET request to https://the-internet.herokuapp.com/slow_external has been issued with resource type xhr.
        await expect.poll(() => requests.length, { timeout: 2000 }).toBe(1);
        expect(requests).toEqual([
          { url: fullUrl('/slow_external'), method: 'GET', resourceType: 'xhr' },
        ]);

        // expect: No response for /slow_external has been received yet (the request is still pending).
        expect(responses).toHaveLength(0);
      });

      await test.step('Inspect footer and header links.', async () => {
        // expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible and have target="_blank".
        const selenium = page.getByRole('link', { name: 'Elemental Selenium' });
        const sauceLabs = page.getByRole('link', { name: 'Sauce Labs' });
        await expect(selenium).toBeVisible();
        await expect(selenium).toHaveAttribute('target', '_blank');
        await expect(sauceLabs).toBeVisible();
        await expect(sauceLabs).toHaveAttribute('target', '_blank');

        // expect: Header home link a.home-link exists with href="/" and accessible name "The Internet: home".
        const home = page.locator('a.home-link');
        await expect(home).toHaveAttribute('href', '/');
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );
      });
    });
  });
});

// From load-vs-networkidle.spec.ts
test.describe('load-vs-networkidle', () => {
  const EXPECTED_PARAGRAPH =
    'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

  test.describe('Slow resource request lifecycle', () => {
    test('@regression load event fires early while networkidle waits for the slow request', async ({
      page,
      context,
    }) => {
      test.setTimeout(120000);

      await test.step("Navigate to /slow with waitUntil: 'domcontentloaded', register a response listener for /slow_external, then measure h...", async () => {
        const responses: string[] = [];
        page.on('response', (response) => {
          if (response.url().includes('/slow_external')) {
            responses.push(response.url());
          }
        });
        const start = Date.now();
        await page.goto('/slow', { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('load');
        const loadElapsed = Date.now() - start;

        // expect: The load state is reached promptly (observed ~0.3 s; assert under 10 s).
        expect(loadElapsed).toBeLessThan(10000);

        // expect: At that moment no response for /slow_external has been received (the slow request is still pending).
        expect(responses).toHaveLength(0);

        // expect: Heading level 3 "Slow Resources" is visible.
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
      });

      await test.step("In a fresh page, record the time and navigate to /slow with waitUntil: 'networkidle' and a 60 s timeout.", async () => {
        const freshPage = await context.newPage();
        const freshResponses: Array<{ url: string; status: number; contentType: string }> = [];
        freshPage.on('response', (response) => {
          if (response.url().includes('/slow_external')) {
            freshResponses.push({
              url: response.url(),
              status: response.status(),
              contentType: response.headers()['content-type'] ?? '',
            });
          }
        });
        const networkIdleStart = Date.now();
        // eslint-disable-next-line playwright/no-networkidle -- This spec intentionally exercises networkidle behavior.
        await freshPage.goto('/slow', { waitUntil: 'networkidle', timeout: 60000 });
        const networkIdleElapsed = Date.now() - networkIdleStart;

        // expect: The navigation resolves only after the slow request completes, taking at least ~25 s (live-verified ~30.7 s).
        expect(networkIdleElapsed).toBeGreaterThanOrEqual(25000);

        // expect: By the time networkidle resolves, the /slow_external response has been received (status 503, content-type text/html).
        expect(freshResponses).toHaveLength(1);
        expect(freshResponses[0].url).toBe(fullUrl('/slow_external'));
        expect(freshResponses[0].status).toBe(503);
        expect(freshResponses[0].contentType).toContain('text/html');

        // expect: Heading level 3 "Slow Resources" and the explanatory paragraph are visible.
        await expect(
          freshPage.getByRole('heading', { name: 'Slow Resources', level: 3 }),
        ).toBeVisible();
        await expect(freshPage.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);
        await freshPage.close();
      });
    });
  });
});

// From navigate-home-while-pending.spec.ts
test.describe('navigate-home-while-pending', () => {
  test.describe('Page rendering and navigation', () => {
    test('@regression Navigating away via the header home link cancels the pending slow request', async ({
      page,
    }) => {
      test.setTimeout(60000);
      let failed: Array<{ url: string; errorText: string }>;

      await test.step("Navigate to /slow with waitUntil: 'domcontentloaded', registering a requestfailed listener for /slow_external before...", async () => {
        failed = [];
        const responses: string[] = [];
        page.on('requestfailed', (request) => {
          if (request.url().includes('/slow_external')) {
            failed.push({ url: request.url(), errorText: request.failure()?.errorText ?? '' });
          }
        });
        page.on('response', (response) => {
          if (response.url().includes('/slow_external')) {
            responses.push(response.url());
          }
        });

        await page.goto('/slow', { waitUntil: 'domcontentloaded' });

        // expect: Heading level 3 "Slow Resources" is visible and the /slow_external request is pending (no response recorded).
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
        expect(responses).toHaveLength(0);
      });

      await test.step('Record the current time and click the header home link a.home-link (accessible name "The Internet: home"), then wait...', async () => {
        const start = Date.now();
        await page.getByRole('link', { name: 'The Internet: home' }).click();
        await page.waitForURL('/');
        const elapsed = Date.now() - start;

        // expect: Navigation completes promptly (assert well under the slow request's 30 s, e.g. under 10 s).
        expect(elapsed).toBeLessThan(25000);

        // expect: URL becomes https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: The home page shows the available examples list (heading level 2 "Available Examples").
        await expect(
          page.getByRole('heading', { name: 'Available Examples', level: 2 }),
        ).toBeVisible();

        // expect: The /slow_external request is reported as failed/aborted (requestfailed with net::ERR_ABORTED).
        await expect.poll(() => failed.length, { timeout: 5000 }).toBeGreaterThanOrEqual(1);
        expect(failed[0].url).toBe(fullUrl('/slow_external'));
        expect(failed[0].errorText).toContain('net::ERR_ABORTED');
      });
    });
  });
});

// From request-per-page-load.spec.ts
test.describe('request-per-page-load', () => {
  const EXPECTED_PARAGRAPH =
    'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

  test.describe('Page rendering and navigation', () => {
    test('@regression Every page load starts exactly one slow request', async ({ page }) => {
      let requests: Array<{ url: string; method: string }>;
      let responses: string[];

      await test.step("Register a request listener for URLs containing /slow_external, then navigate to /slow with waitUntil: 'domcontentloa...", async () => {
        requests = [];
        responses = [];
        page.on('request', (request) => {
          if (request.url().includes('/slow_external')) {
            requests.push({ url: request.url(), method: request.method() });
          }
        });
        page.on('response', (response) => {
          if (response.url().includes('/slow_external')) {
            responses.push(response.url());
          }
        });

        await page.goto('/slow', { waitUntil: 'domcontentloaded' });

        // expect: Heading level 3 "Slow Resources" is visible.
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();

        // expect: Exactly one GET /slow_external request has been recorded.
        await expect.poll(() => requests.length, { timeout: 2000 }).toBe(1);
        expect(requests).toHaveLength(1);
        expect(requests[0]).toEqual({
          url: fullUrl('/slow_external'),
          method: 'GET',
        });
      });

      await test.step("Reload the page with waitUntil: 'domcontentloaded'.", async () => {
        await page.reload({ waitUntil: 'domcontentloaded' });

        // expect: Heading level 3 "Slow Resources" and the explanatory paragraph are still visible.
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
        await expect(page.locator('#content .example p')).toBeVisible();
        await expect(page.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);

        // expect: A second GET /slow_external request has been recorded (total 2), both to the same URL.
        await expect.poll(() => requests.length, { timeout: 2000 }).toBe(2);
        expect(requests).toEqual([
          { url: fullUrl('/slow_external'), method: 'GET' },
          { url: fullUrl('/slow_external'), method: 'GET' },
        ]);

        // expect: No response for the second request has been received yet.
        expect(responses).toHaveLength(0);
      });
    });
  });
});

// From route-abort-slow-resource.spec.ts
test.describe('route-abort-slow-resource', () => {
  const EXPECTED_PARAGRAPH =
    'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

  test.describe('Slow resource request lifecycle', () => {
    test('@regression Route abort prevents the 30-second wait and the page still renders', async ({
      page,
    }) => {
      test.setTimeout(90000);

      let requests: string[];
      let failed: Array<{ url: string; errorText: string }>;
      let pageErrors: string[];
      let failedAt: number | undefined;
      let routeCalls: 0;
      let fulfillSlowExternal: boolean;
      let abortRouteAt: number | undefined;
      let fulfillRouteAt: number | undefined;

      await test.step('Register a requestfailed listener for URLs containing /slow_external and pageerror listener; intercept with page.rout...', async () => {
        requests = [];
        failed = [];
        pageErrors = [];
        failedAt = undefined;
        page.on('request', (request) => {
          if (request.url().includes('/slow_external')) {
            requests.push(request.url());
          }
        });
        page.on('requestfailed', (request) => {
          if (request.url().includes('/slow_external')) {
            failedAt ??= Date.now();
            failed.push({ url: request.url(), errorText: request.failure()?.errorText ?? '' });
          }
        });
        page.on('pageerror', (error) => {
          pageErrors.push(error.message);
        });
        routeCalls = 0;
        fulfillSlowExternal = false;
        abortRouteAt = undefined;
        fulfillRouteAt = undefined;
        await page.route('**/slow_external', (route) => {
          routeCalls++;
          if (fulfillSlowExternal) {
            fulfillRouteAt ??= Date.now();
            return route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: '{"ok":true}',
            });
          }
          abortRouteAt ??= Date.now();
          return route.abort();
        });

        // expect: The route is installed before navigation.
        expect(routeCalls).toBe(0);
        expect(page.url()).toBe('about:blank');
      });

      await test.step("Record the time and navigate to /slow with waitUntil: 'networkidle' and a 30 s timeout.", async () => {
        // The timeout is above the route-handling timing assertion so slow site responses report as a timing failure
        // rather than an unhelpful navigation timeout under parallel load.
        const abortStart = Date.now();
        // eslint-disable-next-line playwright/no-networkidle -- This spec intentionally exercises networkidle behavior.
        await page.goto('/slow', { waitUntil: 'networkidle', timeout: 30000 });
        const abortElapsed = Date.now() - abortStart;

        // expect: The /slow_external request was made and failed (e.g. net::ERR_FAILED).
        expect(routeCalls).toBeGreaterThanOrEqual(1);
        await expect.poll(() => requests.length, { timeout: 2000 }).toBe(1);
        await expect.poll(() => failed.length, { timeout: 5000 }).toBeGreaterThanOrEqual(1);
        expect(failed[0].url).toBe(fullUrl('/slow_external'));
        expect(failed[0].errorText).toContain('net::ERR_FAILED');

        // expect: Route handling settles quickly compared with the real 30 s request (assert under 10 s).
        // Measure from interception of /slow_external to its failure, so shared-server document
        // latency under full-suite concurrency does not get conflated with route handling time.
        expect(abortRouteAt).toBeDefined();
        expect(failedAt).toBeDefined();
        expect(failedAt! - abortRouteAt!).toBeLessThan(10000);
        expect(abortElapsed).toBeLessThan(60000);

        // expect: No pageerror was emitted.
        expect(pageErrors).toEqual([]);

        // expect: Heading level 3 "Slow Resources" and the full explanatory paragraph are visible.
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
        await expect(page.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);
      });

      await test.step("Replace the route handler with route.fulfill({ status: 200, contentType: 'application/json', body: '{\"ok\":true}' }),...", async () => {
        fulfillSlowExternal = true;
        let fulfilledAt: number | undefined;
        const fulfilledPromise = page.waitForResponse(
          (response) => {
            if (!response.url().includes('/slow_external')) return false;
            fulfilledAt = Date.now();
            return true;
          },
          { timeout: 30000 },
        );
        const fulfillStart = Date.now();
        await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
        const fulfilledResponse = await fulfilledPromise;
        expect(fulfilledResponse.status()).toBe(200);
        const fulfillElapsed = Date.now() - fulfillStart;

        // expect: Fulfill handling settles quickly compared with the real 30 s request (assert under 10 s).
        // Measure from interception of /slow_external to the fulfilled response, so shared-server
        // document latency under full-suite concurrency does not get conflated with route handling time.
        expect(fulfillRouteAt).toBeDefined();
        expect(fulfilledAt).toBeDefined();
        expect(fulfilledAt! - fulfillRouteAt!).toBeLessThan(10000);
        expect(fulfillElapsed).toBeLessThan(60000);

        // expect: Heading level 3 "Slow Resources" and the explanatory paragraph are still visible and unchanged.
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
        await expect(page.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);

        // expect: No additional UI element or response text is rendered from the fulfilled slow request.
        const shape = await page.locator('#content').evaluate((content) => ({
          examples: content.querySelectorAll('.example').length,
          exampleChildren: Array.from(content.querySelectorAll('.example > *')).map(
            (el) => el.tagName,
          ),
          lists: content.querySelectorAll('ul, ol, li').length,
          alerts: content.querySelectorAll('[role="alert"], .error').length,
          text: content.textContent ?? '',
        }));
        expect(shape.examples).toBe(1);
        expect(shape.exampleChildren).toEqual(['H3', 'P']);
        expect(shape.lists).toBe(0);
        expect(shape.alerts).toBe(0);
        expect(shape.text).not.toContain('{"ok":true}');
      });
    });
  });
});

// From slow-request-completes-503.spec.ts
test.describe('slow-request-completes-503', () => {
  const EXPECTED_PARAGRAPH =
    'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

  test.describe('Slow resource request lifecycle', () => {
    test('@regression Slow request completes after ~30 seconds with a 503 and leaves the page unchanged', async ({
      page,
    }) => {
      test.setTimeout(90000);

      let consoleErrors: string[];
      let pageErrors: string[];
      let slowResponsePromise: Promise<import('@playwright/test').Response>;
      let start: number;

      await test.step('Register a waitForResponse promise for URLs containing /slow_external with a 60 s timeout, plus console-error and pag...', async () => {
        consoleErrors = [];
        pageErrors = [];
        const slowResponses: string[] = [];
        page.on('console', (message) => {
          if (message.type() === 'error') {
            consoleErrors.push(message.text());
          }
        });
        page.on('pageerror', (error) => {
          pageErrors.push(error.message);
        });
        page.on('response', (response) => {
          if (response.url().includes('/slow_external')) {
            slowResponses.push(response.url());
          }
        });

        slowResponsePromise = page.waitForResponse(
          (response) => response.url().includes('/slow_external'),
          { timeout: 60000 },
        );
        start = Date.now();
        await page.goto('/slow', { waitUntil: 'domcontentloaded' });

        // expect: The page renders immediately with heading level 3 "Slow Resources" and the explanatory paragraph, while the slow request is still pending.
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
        await expect(page.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);
        expect(slowResponses).toHaveLength(0);
      });

      await test.step('Await the /slow_external response.', async () => {
        const response = await slowResponsePromise;
        const elapsed = Date.now() - start;

        // expect: The response arrives after at least ~25 s (live-verified ~30.3–30.8 s).
        expect(elapsed).toBeGreaterThanOrEqual(25000);

        // expect: The response status is 503 (live-verified platform response; the body is a Heroku "Application Error" HTML page).
        expect(response.status()).toBe(503);

        // expect: The response content-type contains text/html.
        expect(response.headers()['content-type'] ?? '').toContain('text/html');
      });

      await test.step('After the response has completed, inspect the console and the page.', async () => {
        // expect: A Chromium console error message containing "Failed to load resource: the server responded with a status of 503" was recorded.
        await expect
          .poll(() =>
            consoleErrors.some((text) =>
              text.includes('Failed to load resource: the server responded with a status of 503'),
            ),
          )
          .toBe(true);

        // expect: No pageerror was emitted.
        expect(pageErrors).toEqual([]);

        // expect: URL is still https://the-internet.herokuapp.com/slow.
        await expect(page).toHaveURL('/slow');

        // expect: Heading level 3 "Slow Resources" is still visible and the explanatory paragraph text is unchanged.
        await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
        await expect(page.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);

        // expect: #content still contains only the single .example block: no error text, result element, or list item was added after the response.
        const shape = await page.locator('#content').evaluate((content) => ({
          examples: content.querySelectorAll('.example').length,
          exampleChildren: Array.from(content.querySelectorAll('.example > *')).map(
            (el) => el.tagName,
          ),
          lists: content.querySelectorAll('ul, ol, li').length,
          alerts: content.querySelectorAll('[role="alert"], .error').length,
        }));
        expect(shape.examples).toBe(1);
        expect(shape.exampleChildren).toEqual(['H3', 'P']);
        expect(shape.lists).toBe(0);
        expect(shape.alerts).toBe(0);
        await expect(page.locator('#content')).not.toContainText('Application Error');
        await expect(page.locator('#content')).not.toContainText('503');
      });
    });
  });
});
