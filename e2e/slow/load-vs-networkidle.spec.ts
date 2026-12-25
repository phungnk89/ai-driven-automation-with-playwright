// spec: specs/slow.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

const EXPECTED_PARAGRAPH =
  'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

test.describe('Slow resource request lifecycle', () => {
  test('load event fires early while networkidle waits for the slow request', async ({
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
