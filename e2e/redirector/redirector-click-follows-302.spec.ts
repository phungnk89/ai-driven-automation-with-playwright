// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Redirect Link', () => {
  test('Clicking "here" follows HTTP 302 to the Status Codes page', async ({ page }) => {
    type NavResponse = { url: string; status: number; location: string | undefined };
    let navResponses: NavResponse[];

    await test.step('Navigate to https://the-internet.herokuapp.com/redirector and begin recording navigation responses.', async () => {
      await page.goto('/redirector');
      navResponses = [];
      page.on('response', (response) => {
        if (response.request().isNavigationRequest()) {
          navResponses.push({
            url: response.url(),
            status: response.status(),
            location: response.headers()['location'],
          });
        }
      });

      // expect: URL is https://the-internet.herokuapp.com/redirector and #redirect is visible.
      await expect(page).toHaveURL('/redirector');
      await expect(page.locator('#redirect')).toBeVisible();
    });

    await test.step("Click #redirect ('here') and wait for the final page to load.", async () => {
      await page.locator('#redirect').click();
      await page.waitForURL(fullUrl('/status_codes'));
      await page.waitForLoadState('load');

      // expect: A navigation response for https://the-internet.herokuapp.com/redirect is observed with status 302 and Location header https://the-internet.herokuapp.com/status_codes.
      const redirectResponse = navResponses.find((r) => r.url === fullUrl('/redirect'));
      expect(redirectResponse).toBeDefined();
      expect(redirectResponse?.status).toBe(302);
      expect(redirectResponse?.location).toBe(fullUrl('/status_codes'));

      // expect: A navigation response for https://the-internet.herokuapp.com/status_codes is observed with status 200.
      const statusCodesResponse = navResponses.find((r) => r.url === fullUrl('/status_codes'));
      expect(statusCodesResponse).toBeDefined();
      expect(statusCodesResponse?.status).toBe(200);

      // expect: Final URL is https://the-internet.herokuapp.com/status_codes.
      await expect(page).toHaveURL('/status_codes');

      // expect: Heading 'Status Codes' is visible on the destination page.
      await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
    });
  });
});
