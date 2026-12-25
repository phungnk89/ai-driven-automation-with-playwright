// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const INTRO_TEXT =
  "A cookie banner covers the bottom of the page until you make a choice. The choice is saved in the cookie_consent cookie (all or necessary), and the server leaves the banner out once it's set.";
const BANNER_TEXT =
  'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.';

test.describe('Initial Banner and Page Content', () => {
  test('Initial page state with undecided consent', async ({ page, context }) => {
    const dialogs: string[] = [];
    page.on('dialog', (dialog) => {
      dialogs.push(dialog.message());
      void dialog.dismiss();
    });

    await test.step('In a fresh browser context with no cookies, navigate to https://the-internet.herokuapp.com/cookie_consent.', async () => {
      await page.goto('/cookie_consent');

      // expect: The page URL is https://the-internet.herokuapp.com/cookie_consent and the page title is 'The Internet'.
      await expect(page).toHaveURL('/cookie_consent');
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Cookie Consent' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Cookie Consent' })).toBeVisible();

      // expect: The intro paragraph reads 'A cookie banner covers the bottom of the page until you make a choice. The choice is saved in the cookie_consent cookie (all or necessary), and the server leaves the banner out once it's set.'.
      await expect(page.locator('#content p').first()).toHaveText(INTRO_TEXT);

      // expect: #consent-status has the exact text 'Analytics cookies: not decided yet'.
      await expect(page.locator('#consent-status')).toHaveText(
        'Analytics cookies: not decided yet',
      );

      // expect: Link 'Forget my choice' is visible with href '/cookie_consent/reset'.
      const resetLink = page.getByRole('link', { name: 'Forget my choice' });
      await expect(resetLink).toBeVisible();
      await expect(resetLink).toHaveAttribute('href', '/cookie_consent/reset');

      // expect: No `cookie_consent` cookie exists in context.cookies() and no browser dialog event fires on load.
      const consentCookies = (await context.cookies()).filter(
        (cookie) => cookie.name === 'cookie_consent',
      );
      expect(consentCookies).toHaveLength(0);
      expect(dialogs).toHaveLength(0);
    });

    await test.step('Inspect the cookie banner at the bottom of the page.', async () => {
      // expect: The dialog #cookie-banner is visible with the text 'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.'.
      const banner = page.locator('#cookie-banner');
      await expect(banner).toBeVisible();
      await expect(page.locator('#cookie-banner-title')).toHaveText(BANNER_TEXT);
      await expect(page.getByRole('dialog', { name: BANNER_TEXT })).toBeVisible();

      // expect: Buttons 'Accept all', 'Only necessary', and 'Customize' are visible inside the banner.
      await expect(banner.getByRole('button', { name: 'Accept all' })).toBeVisible();
      await expect(banner.getByRole('button', { name: 'Only necessary' })).toBeVisible();
      await expect(banner.getByRole('button', { name: 'Customize' })).toBeVisible();

      // expect: Button 'Customize' has aria-expanded='false'.
      await expect(banner.getByRole('button', { name: 'Customize' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );

      // expect: Button 'Save my choice', checkbox 'Necessary (always on)', and checkbox 'Analytics' are not visible (the settings block is hidden).
      await expect(page.locator('#save-settings')).toBeHidden();
      await expect(page.getByLabel('Necessary (always on)', { exact: true })).toBeHidden();
      await expect(page.getByLabel('Analytics', { exact: true })).toBeHidden();
    });
  });
});
