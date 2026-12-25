// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const UNDECIDED = 'Analytics cookies: not decided yet';

test.describe('Initial Banner and Page Content', () => {
  test('Customize expands and collapses settings without saving a choice', async ({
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
