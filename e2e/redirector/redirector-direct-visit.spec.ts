// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Redirect Link', () => {
  test('Direct browser navigation to /redirect lands on /status_codes', async ({ page }) => {
    await test.step('Navigate directly to https://the-internet.herokuapp.com/redirect in the browser and record navigation responses.', async () => {
      type NavResponse = { url: string; status: number; location: string | undefined };
      const navResponses: NavResponse[] = [];
      page.on('response', (response) => {
        if (response.request().isNavigationRequest()) {
          navResponses.push({
            url: response.url(),
            status: response.status(),
            location: response.headers()['location'],
          });
        }
      });

      await page.goto('/redirect');
      await page.waitForURL(fullUrl('/status_codes'));
      await page.waitForLoadState('load');

      // expect: A response for /redirect with status 302 and Location https://the-internet.herokuapp.com/status_codes is observed.
      const redirectResponse = navResponses.find((r) => r.url === fullUrl('/redirect'));
      expect(redirectResponse).toBeDefined();
      expect(redirectResponse?.status).toBe(302);
      expect(redirectResponse?.location).toBe(fullUrl('/status_codes'));

      // expect: A response for /status_codes with status 200 is observed.
      const statusCodesResponse = navResponses.find((r) => r.url === fullUrl('/status_codes'));
      expect(statusCodesResponse).toBeDefined();
      expect(statusCodesResponse?.status).toBe(200);

      // expect: Final URL is https://the-internet.herokuapp.com/status_codes.
      await expect(page).toHaveURL('/status_codes');
    });

    await test.step('Inspect the rendered page.', async () => {
      // expect: Heading 'Status Codes' is visible.
      await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

      // expect: The page text describes HTTP status codes and lists 200, 301, 404, and 500.
      const content = page.locator('#content');
      await expect(content).toContainText('HTTP status codes');
      for (const code of ['200', '301', '404', '500']) {
        await expect(content).toContainText(code);
      }
    });
  });
});
