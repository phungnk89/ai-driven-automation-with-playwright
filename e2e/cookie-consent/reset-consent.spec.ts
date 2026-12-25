// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { request as playwrightRequest } from '@playwright/test';
import { fullUrl } from '../../data/urls';

test.describe('Reset and Edge Cases', () => {
  test('Forget my choice and /cookie_consent/reset clear the cookie and restore the banner', async ({
    page,
    context,
  }) => {
    await test.step("In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent, click 'Accept all' and wait for th...", async () => {
      await page.goto('/cookie_consent');
      await Promise.all([
        page.waitForEvent('load'),
        page.getByRole('button', { name: 'Accept all' }).click(),
      ]);
      await Promise.all([
        page.waitForEvent('load'),
        page.getByRole('link', { name: 'Forget my choice' }).click(),
      ]);

      // expect: The final URL is https://the-internet.herokuapp.com/cookie_consent (not /cookie_consent/reset).
      await expect(page).toHaveURL('/cookie_consent');

      // expect: The `cookie_consent` cookie has been removed (no cookie with that name remains in context.cookies()).
      expect(
        (await context.cookies()).filter((cookie) => cookie.name === 'cookie_consent'),
      ).toHaveLength(0);

      // expect: The banner is rendered again (#cookie-banner count 1 and visible) with buttons 'Accept all', 'Only necessary', and 'Customize'.
      const banner = page.locator('#cookie-banner');
      await expect(banner).toHaveCount(1);
      await expect(banner).toBeVisible();
      await expect(banner.getByRole('button', { name: 'Accept all' })).toBeVisible();
      await expect(banner.getByRole('button', { name: 'Only necessary' })).toBeVisible();
      await expect(banner.getByRole('button', { name: 'Customize' })).toBeVisible();

      // expect: #consent-status reads 'Analytics cookies: not decided yet' and no flash message appears.
      await expect(page.locator('#consent-status')).toHaveText(
        'Analytics cookies: not decided yet',
      );
      await expect(page.locator('.flash')).toHaveCount(0);
    });

    await test.step('Using a Playwright API request context with maxRedirects: 0, send a GET request to https://the-internet.herokuapp.com...', async () => {
      const api = await playwrightRequest.newContext({ maxRedirects: 0 });
      const resetResponse = await api.get('/cookie_consent/reset');

      // expect: Response status is 302.
      expect(resetResponse.status()).toBe(302);

      // expect: The location header is '/cookie_consent'.
      expect(resetResponse.headers()['location']).toBe(fullUrl('/cookie_consent'));

      // expect: The set-cookie header includes 'cookie_consent=;', 'path=/', and 'max-age=0'.
      const setCookie = resetResponse.headers()['set-cookie'];
      expect(setCookie).toBeDefined();
      expect(setCookie).toContain('cookie_consent=;');
      expect(setCookie).toContain('path=/');
      expect(setCookie).toContain('max-age=0');
      await api.dispose();
    });

    await test.step("Back in the browser, click 'Only necessary' and wait for the reload (status becomes 'Analytics cookies: blocked'), th...", async () => {
      await Promise.all([
        page.waitForEvent('load'),
        page.getByRole('button', { name: 'Only necessary' }).click(),
      ]);
      await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: blocked');
      await page.goto('/cookie_consent/reset');

      // expect: After the redirect, the page URL is https://the-internet.herokuapp.com/cookie_consent.
      await expect(page).toHaveURL('/cookie_consent');

      // expect: The `cookie_consent` cookie is removed again, the banner is visible, and #consent-status reads 'Analytics cookies: not decided yet'.
      expect(
        (await context.cookies()).filter((cookie) => cookie.name === 'cookie_consent'),
      ).toHaveLength(0);
      await expect(page.locator('#cookie-banner')).toBeVisible();
      await expect(page.locator('#consent-status')).toHaveText(
        'Analytics cookies: not decided yet',
      );
    });
  });
});
