// spec: specs/cookie-consent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const BANNER_TEXT =
  'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.';

test.describe('Initial Banner and Page Content', () => {
  test('Banner exposes dialog semantics, fixed positioning, and hidden settings', async ({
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
      await expect(page.locator('#customize')).toHaveAttribute('aria-controls', 'cookie-settings');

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
