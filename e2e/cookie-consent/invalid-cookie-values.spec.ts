// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { BASE_URL } from '../../data/urls';

test.describe('Reset and Edge Cases', () => {
  test('Invalid and case-mismatched cookie_consent values are treated as undecided', async ({
    page,
    context,
  }) => {
    await test.step("In a fresh context, add a cookie { name: 'cookie_consent', value: 'bogus', url: '' } via context.addCookies, then nav...", async () => {
      await context.addCookies([{ name: 'cookie_consent', value: 'bogus', url: BASE_URL }]);
      await page.goto('/cookie_consent');

      // expect: #cookie-banner is present and visible with buttons 'Accept all', 'Only necessary', and 'Customize'.
      const banner = page.locator('#cookie-banner');
      await expect(banner).toBeVisible();
      await expect(banner.getByRole('button', { name: 'Accept all' })).toBeVisible();
      await expect(banner.getByRole('button', { name: 'Only necessary' })).toBeVisible();
      await expect(banner.getByRole('button', { name: 'Customize' })).toBeVisible();

      // expect: #consent-status reads 'Analytics cookies: not decided yet'.
      await expect(page.locator('#consent-status')).toHaveText(
        'Analytics cookies: not decided yet',
      );

      // expect: The invalid cookie is not deleted by the server: context.cookies() still lists `cookie_consent` with value 'bogus'.
      const bogusCookie = (await context.cookies()).find(
        (cookie) => cookie.name === 'cookie_consent',
      );
      expect(bogusCookie?.value).toBe('bogus');
    });

    await test.step("Clear cookies, add cookie_consent with value 'ALL' (uppercase), navigate to /cookie_consent; then repeat with an empt...", async () => {
      await context.clearCookies();
      await context.addCookies([{ name: 'cookie_consent', value: 'ALL', url: BASE_URL }]);
      await page.goto('/cookie_consent');

      // expect: For 'ALL', the banner is present and #consent-status reads 'Analytics cookies: not decided yet'.
      const uppercaseCookie = (await context.cookies()).find(
        (cookie) => cookie.name === 'cookie_consent',
      );
      expect(uppercaseCookie?.value).toBe('ALL');
      await expect(page.locator('#cookie-banner')).toBeVisible();
      await expect(page.locator('#consent-status')).toHaveText(
        'Analytics cookies: not decided yet',
      );

      await context.clearCookies();
      await context.addCookies([{ name: 'cookie_consent', value: '', url: BASE_URL }]);
      await page.goto('/cookie_consent');

      // expect: For the empty value, the banner is present and #consent-status reads 'Analytics cookies: not decided yet'.
      const emptyCookie = (await context.cookies()).find(
        (cookie) => cookie.name === 'cookie_consent',
      );
      expect(emptyCookie?.value).toBe('');
      await expect(page.locator('#cookie-banner')).toBeVisible();
      await expect(page.locator('#consent-status')).toHaveText(
        'Analytics cookies: not decided yet',
      );

      // expect: Matching is case-sensitive and exact; only lowercase 'all' and 'necessary' are recognized.
      expect(uppercaseCookie?.value).toBe('ALL');
      expect(emptyCookie?.value).toBe('');
    });

    await test.step("Clear cookies, add cookie_consent with value 'necessary', navigate to /cookie_consent; then clear cookies, add value...", async () => {
      await context.clearCookies();
      await context.addCookies([{ name: 'cookie_consent', value: 'necessary', url: BASE_URL }]);
      await page.goto('/cookie_consent');

      // expect: With 'necessary' the banner is absent (count 0) and #consent-status reads 'Analytics cookies: blocked'.
      await expect(page.locator('#cookie-banner')).toHaveCount(0);
      await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: blocked');

      await context.clearCookies();
      await context.addCookies([{ name: 'cookie_consent', value: 'all', url: BASE_URL }]);
      await page.reload();

      // expect: With 'all' the banner is absent (count 0) and #consent-status reads 'Analytics cookies: allowed'.
      await expect(page.locator('#cookie-banner')).toHaveCount(0);
      await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: allowed');

      await context.clearCookies();
      await page.reload();

      // expect: After clearCookies() and reload, the banner is present again and #consent-status returns to 'Analytics cookies: not decided yet'.
      await expect(page.locator('#cookie-banner')).toHaveCount(1);
      await expect(page.locator('#cookie-banner')).toBeVisible();
      await expect(page.locator('#consent-status')).toHaveText(
        'Analytics cookies: not decided yet',
      );
    });
  });
});
