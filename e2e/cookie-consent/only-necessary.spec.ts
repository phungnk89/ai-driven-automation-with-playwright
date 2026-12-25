// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const ONE_YEAR_SECONDS = 31536000;

test.describe('Saving a Consent Choice', () => {
  test('Only necessary saves cookie_consent=necessary and shows blocked', async ({
    page,
    context,
  }) => {
    // 1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent and click 'Only necessary' while waiting for the reload.
    await page.goto('/cookie_consent');
    await Promise.all([
      page.waitForEvent('load'),
      page.getByRole('button', { name: 'Only necessary' }).click(),
    ]);

    // expect: The page reloads and the URL remains https://the-internet.herokuapp.com/cookie_consent.
    await expect(page).toHaveURL('/cookie_consent');

    // expect: The `cookie_consent` cookie has value 'necessary' with path '/' and an expiry about one year ahead.
    const cookie = (await context.cookies()).find((c) => c.name === 'cookie_consent');
    expect(cookie).toBeDefined();
    expect(cookie!.value).toBe('necessary');
    expect(cookie!.path).toBe('/');
    const nowSeconds = Date.now() / 1000;
    expect(cookie!.expires).toBeGreaterThan(nowSeconds + ONE_YEAR_SECONDS - 3600);
    expect(cookie!.expires).toBeLessThan(nowSeconds + ONE_YEAR_SECONDS + 3600);

    // expect: #cookie-banner is absent from the DOM (count 0).
    await expect(page.locator('#cookie-banner')).toHaveCount(0);

    // expect: #consent-status has the exact text 'Analytics cookies: blocked'.
    await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: blocked');
  });
});
