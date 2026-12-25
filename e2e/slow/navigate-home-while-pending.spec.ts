// spec: specs/slow.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Page rendering and navigation', () => {
  test('Navigating away via the header home link cancels the pending slow request', async ({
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
