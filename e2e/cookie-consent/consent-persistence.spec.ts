// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Saving a Consent Choice', () => {
  test('Saved consent persists across reloads and navigation', async ({ page, context }) => {
    const dialogs: string[] = [];
    page.on('dialog', (dialog) => {
      dialogs.push(dialog.message());
      void dialog.dismiss();
    });

    await test.step("In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent, click 'Accept all', and wait for t...", async () => {
      await page.goto('/cookie_consent');
      await Promise.all([
        page.waitForEvent('load'),
        page.getByRole('button', { name: 'Accept all' }).click(),
      ]);

      // expect: The `cookie_consent` cookie equals 'all' and #consent-status reads 'Analytics cookies: allowed'.
      const consentCookie = (await context.cookies()).find((c) => c.name === 'cookie_consent');
      expect(consentCookie?.value).toBe('all');
      await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: allowed');

      // expect: #cookie-banner count is 0.
      await expect(page.locator('#cookie-banner')).toHaveCount(0);
    });

    await test.step('Reload the page twice and capture each response.', async () => {
      for (let i = 0; i < 2; i++) {
        const reloadResponse = await page.reload();

        // expect: Each reload returns status 200 with the URL https://the-internet.herokuapp.com/cookie_consent.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(200);
        await expect(page).toHaveURL('/cookie_consent');

        // expect: The banner remains absent after every reload and #consent-status stays 'Analytics cookies: allowed'.
        await expect(page.locator('#cookie-banner')).toHaveCount(0);
        await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: allowed');

        // expect: The `cookie_consent` cookie is still 'all' and no dialog events occur.
        const reloadedCookie = (await context.cookies()).find((c) => c.name === 'cookie_consent');
        expect(reloadedCookie?.value).toBe('all');
        expect(dialogs).toHaveLength(0);
      }
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/ and then back to https://the-internet.herokuapp.com/cookie_consent.', async () => {
      await page.goto('/');

      // expect: The home page heading 'Welcome to the-internet' is visible.
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();

      await page.goto('/cookie_consent');

      // expect: Back on /cookie_consent, #cookie-banner is still absent and #consent-status reads 'Analytics cookies: allowed'.
      await expect(page.locator('#cookie-banner')).toHaveCount(0);
      await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: allowed');

      // expect: No localStorage or sessionStorage keys are created by the consent feature.
      const storageKeys = await page.evaluate(() => ({
        localStorage: Object.keys(window.localStorage),
        sessionStorage: Object.keys(window.sessionStorage),
      }));
      expect(storageKeys.localStorage).toEqual([]);
      expect(storageKeys.sessionStorage).toEqual([]);
    });
  });
});
