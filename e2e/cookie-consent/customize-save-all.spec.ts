// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Saving a Consent Choice', () => {
  test('Save my choice with Analytics checked saves all', async ({ page, context }) => {
    // 1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent, click 'Customize', tick the 'Analytics' checkbox, then click 'Save my choice' while waiting for the reload.
    await page.goto('/cookie_consent');
    await page.getByRole('button', { name: 'Customize' }).click();
    const analytics = page.getByLabel('Analytics', { exact: true });
    const necessary = page.getByLabel('Necessary (always on)', { exact: true });
    await analytics.check();

    // expect: The 'Analytics' checkbox is checked before saving and the 'Necessary (always on)' checkbox was checked and disabled.
    await expect(analytics).toBeChecked();
    await expect(necessary).toBeChecked();
    await expect(necessary).toBeDisabled();

    await Promise.all([
      page.waitForEvent('load'),
      page.getByRole('button', { name: 'Save my choice' }).click(),
    ]);

    // expect: The page reloads at https://the-internet.herokuapp.com/cookie_consent.
    await expect(page).toHaveURL('/cookie_consent');

    // expect: The `cookie_consent` cookie value is 'all'.
    const cookie = (await context.cookies()).find((c) => c.name === 'cookie_consent');
    expect(cookie).toBeDefined();
    expect(cookie!.value).toBe('all');

    // expect: #cookie-banner is absent from the DOM.
    await expect(page.locator('#cookie-banner')).toHaveCount(0);

    // expect: #consent-status reads 'Analytics cookies: allowed'.
    await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: allowed');
  });
});
