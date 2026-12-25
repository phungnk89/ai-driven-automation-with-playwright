// spec: specs/slow.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const EXPECTED_PARAGRAPH =
  'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

test.describe('Slow resource request lifecycle', () => {
  test('API-only: direct request to /slow_external takes ~30 seconds and returns the platform error', async ({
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
