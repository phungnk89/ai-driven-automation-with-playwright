// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { BASE_URL, fullUrl } from '../../data/urls';
import { request as playwrightRequest } from '@playwright/test';

// From accept-all.spec.ts
test.describe('accept-all', () => {
  const ONE_YEAR_SECONDS = 31536000;

  test.describe('Saving a Consent Choice', () => {
    test('@regression Accept all saves cookie_consent=all and shows allowed', async ({
      page,
      context,
    }) => {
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
});

// From banner-accessibility.spec.ts
test.describe('banner-accessibility', () => {
  const BANNER_TEXT =
    'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.';

  test.describe('Initial Banner and Page Content', () => {
    test('@regression Banner exposes dialog semantics, fixed positioning, and hidden settings', async ({
      page,
    }) => {
      let settings: import('@playwright/test').Locator;

      await test.step('In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent and inspect attributes and computed...', async () => {
        await page.goto('/cookie_consent');
        const banner = page.locator('#cookie-banner');

        // expect: #cookie-banner has role='dialog', aria-labelledby='cookie-banner-title', and aria-modal='false'.
        await expect(banner).toHaveAttribute('role', 'dialog');
        await expect(banner).toHaveAttribute('aria-labelledby', 'cookie-banner-title');
        await expect(banner).toHaveAttribute('aria-modal', 'false');

        // expect: Its accessible name is 'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.'.
        const dialog = page.getByRole('dialog', { name: BANNER_TEXT });
        await expect(dialog).toHaveCount(1);
        await expect(dialog).toBeVisible();

        // expect: Computed position is 'fixed' with the banner pinned to the bottom of the viewport (z-index 200), overlaying the bottom of the page.
        const bannerStyles = await banner.evaluate((el) => {
          const styles = window.getComputedStyle(el);
          return {
            position: styles.position,
            zIndex: styles.zIndex,
            bottom: styles.bottom,
          };
        });
        expect(bannerStyles.position).toBe('fixed');
        expect(bannerStyles.zIndex).toBe('200');
        expect(bannerStyles.bottom).toBe('16px');
        const bannerBox = await banner.boundingBox();
        const viewport = page.viewportSize();
        expect(bannerBox).not.toBeNull();
        expect(viewport).not.toBeNull();
        expect(bannerBox!.y + bannerBox!.height).toBeLessThanOrEqual(viewport!.height);
        expect(viewport!.height - (bannerBox!.y + bannerBox!.height)).toBeLessThanOrEqual(20);

        // expect: The #cookie-settings element has the hidden attribute and computed display 'none'.
        settings = page.locator('#cookie-settings');
        expect(await settings.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        expect(await settings.evaluate((el) => window.getComputedStyle(el).display)).toBe('none');
      });

      await test.step('Locate the buttons and checkboxes by role.', async () => {
        // expect: getByRole('button', { name: 'Accept all' }), { name: 'Only necessary' }, and { name: 'Customize' } each match exactly one visible button.
        const acceptAll = page.getByRole('button', { name: 'Accept all' });
        const onlyNecessary = page.getByRole('button', { name: 'Only necessary' });
        const customize = page.getByRole('button', { name: 'Customize' });
        await expect(acceptAll).toHaveCount(1);
        await expect(acceptAll).toBeVisible();
        await expect(onlyNecessary).toHaveCount(1);
        await expect(onlyNecessary).toBeVisible();
        await expect(customize).toHaveCount(1);
        await expect(customize).toBeVisible();

        // expect: #customize has aria-controls='cookie-settings'.
        await expect(page.locator('#customize')).toHaveAttribute(
          'aria-controls',
          'cookie-settings',
        );

        // expect: The checkboxes 'Necessary (always on)' and 'Analytics' exist inside the hidden settings block but are not visible.
        const necessaryCheckbox = settings.getByLabel('Necessary (always on)', { exact: true });
        const analyticsCheckbox = settings.getByLabel('Analytics', { exact: true });
        await expect(necessaryCheckbox).toHaveCount(1);
        await expect(necessaryCheckbox).toBeAttached();
        await expect(necessaryCheckbox).toBeHidden();
        await expect(analyticsCheckbox).toHaveCount(1);
        await expect(analyticsCheckbox).toBeAttached();
        await expect(analyticsCheckbox).toBeHidden();
      });
    });
  });
});

// From consent-persistence.spec.ts
test.describe('consent-persistence', () => {
  test.describe('Saving a Consent Choice', () => {
    test('@regression Saved consent persists across reloads and navigation', async ({
      page,
      context,
    }) => {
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
});

// From customize-save-all.spec.ts
test.describe('customize-save-all', () => {
  test.describe('Saving a Consent Choice', () => {
    test('@regression Save my choice with Analytics checked saves all', async ({
      page,
      context,
    }) => {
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
});

// From customize-save-necessary.spec.ts
test.describe('customize-save-necessary', () => {
  test.describe('Saving a Consent Choice', () => {
    test('@regression Save my choice with Analytics unchecked saves necessary', async ({
      page,
      context,
    }) => {
      // 1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent, click 'Customize', leave the 'Analytics' checkbox unchecked, and click 'Save my choice' while waiting for the reload.
      await page.goto('/cookie_consent');
      await page.getByRole('button', { name: 'Customize' }).click();
      const analytics = page.getByLabel('Analytics', { exact: true });

      // expect: The 'Analytics' checkbox is unchecked before saving.
      await expect(analytics).not.toBeChecked();

      await Promise.all([
        page.waitForEvent('load'),
        page.getByRole('button', { name: 'Save my choice' }).click(),
      ]);

      // expect: The page reloads at https://the-internet.herokuapp.com/cookie_consent.
      await expect(page).toHaveURL('/cookie_consent');

      // expect: The `cookie_consent` cookie value is 'necessary'.
      const cookie = (await context.cookies()).find((c) => c.name === 'cookie_consent');
      expect(cookie).toBeDefined();
      expect(cookie!.value).toBe('necessary');

      // expect: #cookie-banner is absent from the DOM.
      await expect(page.locator('#cookie-banner')).toHaveCount(0);

      // expect: #consent-status reads 'Analytics cookies: blocked'.
      await expect(page.locator('#consent-status')).toHaveText('Analytics cookies: blocked');
    });
  });
});

// From customize-toggle.spec.ts
test.describe('customize-toggle', () => {
  const UNDECIDED = 'Analytics cookies: not decided yet';

  test.describe('Initial Banner and Page Content', () => {
    test('@regression Customize expands and collapses settings without saving a choice', async ({
      page,
      context,
    }) => {
      let loadCount = 0;
      page.on('load', () => {
        loadCount++;
      });

      let customize: import('@playwright/test').Locator;
      let settings: import('@playwright/test').Locator;
      let analytics: import('@playwright/test').Locator;
      let banner: import('@playwright/test').Locator;
      let status: import('@playwright/test').Locator;

      await test.step("In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent and click the 'Customize' button.", async () => {
        await page.goto('/cookie_consent');
        customize = page.getByRole('button', { name: 'Customize' });
        settings = page.locator('#cookie-settings');
        const necessary = page.getByLabel('Necessary (always on)', { exact: true });
        analytics = page.getByLabel('Analytics', { exact: true });
        banner = page.locator('#cookie-banner');
        status = page.locator('#consent-status');
        const saveButton = page.getByRole('button', { name: 'Save my choice' });

        await customize.click();

        // expect: #cookie-settings becomes visible (hidden attribute removed).
        await expect(settings).toBeVisible();
        expect(await settings.evaluate((el) => el.hasAttribute('hidden'))).toBe(false);

        // expect: #customize has aria-expanded='true'.
        await expect(customize).toHaveAttribute('aria-expanded', 'true');

        // expect: Checkbox 'Necessary (always on)' is visible, checked, and disabled.
        await expect(necessary).toBeVisible();
        await expect(necessary).toBeChecked();
        await expect(necessary).toBeDisabled();

        // expect: Checkbox 'Analytics' is visible and unchecked.
        await expect(analytics).toBeVisible();
        await expect(analytics).not.toBeChecked();

        // expect: Button 'Save my choice' is visible.
        await expect(saveButton).toBeVisible();

        // expect: No `cookie_consent` cookie has been set and #cookie-banner is still present with #consent-status still 'Analytics cookies: not decided yet'.
        expect(
          (await context.cookies()).filter((cookie) => cookie.name === 'cookie_consent'),
        ).toHaveLength(0);
        await expect(banner).toBeVisible();
        await expect(status).toHaveText(UNDECIDED);
      });

      await test.step("Click 'Customize' a second time.", async () => {
        await customize.click();

        // expect: #cookie-settings is hidden again and #customize has aria-expanded='false'.
        await expect(settings).toBeHidden();
        await expect(customize).toHaveAttribute('aria-expanded', 'false');

        // expect: No cookie is set, the banner remains visible, and the status text is unchanged.
        expect(
          (await context.cookies()).filter((cookie) => cookie.name === 'cookie_consent'),
        ).toHaveLength(0);
        await expect(banner).toBeVisible();
        await expect(status).toHaveText(UNDECIDED);
      });

      await test.step("Click 'Customize' again, check the 'Analytics' checkbox, then click 'Customize' to collapse without saving.", async () => {
        await customize.click();
        await analytics.check();

        // expect: The 'Analytics' checkbox is checked after clicking it.
        await expect(analytics).toBeChecked();

        await customize.click();

        // expect: After collapsing, #cookie-settings is hidden but the Analytics checkbox remains checked in the DOM.
        await expect(settings).toBeHidden();
        await expect(analytics).toBeChecked();

        // expect: No `cookie_consent` cookie is set by toggling, and the page has not reloaded (status still 'Analytics cookies: not decided yet').
        expect(
          (await context.cookies()).filter((cookie) => cookie.name === 'cookie_consent'),
        ).toHaveLength(0);
        await expect(status).toHaveText(UNDECIDED);
        expect(loadCount).toBe(1);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  const INTRO_TEXT =
    "A cookie banner covers the bottom of the page until you make a choice. The choice is saved in the cookie_consent cookie (all or necessary), and the server leaves the banner out once it's set.";
  const BANNER_TEXT =
    'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.';

  test.describe('Initial Banner and Page Content', () => {
    test('@regression Initial page state with undecided consent', async ({ page, context }) => {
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
});

// From invalid-cookie-values.spec.ts
test.describe('invalid-cookie-values', () => {
  test.describe('Reset and Edge Cases', () => {
    test('@regression Invalid and case-mismatched cookie_consent values are treated as undecided', async ({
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
});

// From only-necessary.spec.ts
test.describe('only-necessary', () => {
  const ONE_YEAR_SECONDS = 31536000;

  test.describe('Saving a Consent Choice', () => {
    test('@regression Only necessary saves cookie_consent=necessary and shows blocked', async ({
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
});

// From reset-consent.spec.ts
test.describe('reset-consent', () => {
  test.describe('Reset and Edge Cases', () => {
    test('@regression Forget my choice and /cookie_consent/reset clear the cookie and restore the banner', async ({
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
});
