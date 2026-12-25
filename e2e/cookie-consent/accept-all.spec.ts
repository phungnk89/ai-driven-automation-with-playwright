// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { BASE_URL } from '../../data/urls';

const ONE_YEAR_SECONDS = 31536000;

test.describe('Saving a Consent Choice', () => {
  test('Accept all saves cookie_consent=all and shows allowed', async ({ page, context }) => {
    // 1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent and click 'Accept all' while waiting for the resulting page reload to finish.
    await page.goto('/cookie_consent');
    await Promise.all([
      page.waitForEvent('load'),
      page.getByRole('button', { name: 'Accept all' }).click(),
    ]);

    // expect: The page reloads and the URL remains https://the-internet.herokuapp.com/cookie_consent with title 'The Internet'.
    await expect(page).toHaveURL('/cookie_consent');
    await expect(page).toHaveTitle('The Internet');

    // expect: A `cookie_consent` cookie exists with value 'all', domain 'the-internet.herokuapp.com', path '/', sameSite 'Lax', httpOnly false, secure false, and an expiry roughly one year in the future (max-age 31536000).
    const cookie = (await context.cookies()).find((c) => c.name === 'cookie_consent');
    expect(cookie).toBeDefined();
    expect(cookie!.value).toBe('all');
    expect(cookie!.domain).toBe(new URL(BASE_URL).hostname);
    expect(cookie!.path).toBe('/');
    expect(cookie!.sameSite).toBe('Lax');
    expect(cookie!.httpOnly).toBe(false);
    expect(cookie!.secure).toBe(false);
    const nowSeconds = Date.now() / 1000;
    expect(cookie!.expires).toBeGreaterThan(nowSeconds + ONE_YEAR_SECONDS - 3600);
    expect(cookie!.expires).toBeLessThan(nowSeconds + ONE_YEAR_SECONDS + 3600);

    // expect: document.cookie contains 'cookie_consent=all'.
    expect(await page.evaluate(() => document.cookie)).toContain('cookie_consent=all');

    // expect: #cookie-banner is absent from the DOM (page.locator('#cookie-banner').count() is 0).
    await expect(page.locator('#cookie-banner')).toHaveCount(0);

    // expect: #consent-status has the exact text 'Analytics cookies: allowed'.
    await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: allowed');

    // expect: Heading 'Cookie Consent' and link 'Forget my choice' remain visible.
    await expect(page.getByRole('heading', { level: 3, name: 'Cookie Consent' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Forget my choice' })).toBeVisible();
  });
});
