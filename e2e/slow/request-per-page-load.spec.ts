// spec: specs/slow.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

const EXPECTED_PARAGRAPH =
  'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

test.describe('Page rendering and navigation', () => {
  test('Every page load starts exactly one slow request', async ({ page }) => {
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
