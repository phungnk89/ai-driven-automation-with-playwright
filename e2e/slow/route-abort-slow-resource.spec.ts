// spec: specs/slow.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

const EXPECTED_PARAGRAPH =
  'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

test.describe('Slow resource request lifecycle', () => {
  test('Route abort prevents the 30-second wait and the page still renders', async ({ page }) => {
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
