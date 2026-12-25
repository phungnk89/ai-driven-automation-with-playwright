// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Redirect Link', () => {
  test('Reloading the destination does not re-trigger the redirect', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/redirector and click #redirect.', async () => {
      await page.goto('/redirector');
      await page.locator('#redirect').click();
      await page.waitForURL(fullUrl('/status_codes'));
      await page.waitForLoadState('load');

      // expect: Final URL is https://the-internet.herokuapp.com/status_codes with heading 'Status Codes'.
      await expect(page).toHaveURL('/status_codes');
      await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
    });

    await test.step('Start recording navigation requests, then reload the page.', async () => {
      const navigationRequests: string[] = [];
      page.on('request', (request) => {
        if (request.isNavigationRequest()) {
          navigationRequests.push(request.url());
        }
      });

      await page.reload();

      // expect: URL remains https://the-internet.herokuapp.com/status_codes.
      await expect(page).toHaveURL('/status_codes');

      // expect: Heading 'Status Codes' is visible and the status code list (200, 301, 404, 500) still renders.
      await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
      for (const code of ['200', '301', '404', '500']) {
        const link = page.locator('#content a').filter({ hasText: new RegExp(`^${code}$`) });
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('href', `status_codes/${code}`);
      }

      // expect: No navigation request to /redirect occurs during reload.
      expect(navigationRequests.some((url) => new URL(url).pathname === '/redirect')).toBe(false);
    });
  });
});
