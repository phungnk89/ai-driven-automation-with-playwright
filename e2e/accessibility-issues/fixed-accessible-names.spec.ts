// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Fixed variant (?fixed=true)', () => {
  test('Fixed widgets expose accessible names', async ({ page }) => {
    await test.step('Navigate to /accessibility_issues?fixed=true and inspect the widget attributes.', async () => {
      await page.goto('/accessibility_issues?fixed=true');
      await expect(page.locator('#mode')).toContainText('All issues on this page are fixed');

      // expect: #profile-image has alt 'Profile photo'.
      await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');

      // expect: label[for=search-input] has text 'Search' and label[for=size-select] has text 'Size'.
      await expect(page.locator('label[for="search-input"]')).toHaveText('Search');
      await expect(page.locator('label[for="size-select"]')).toHaveText('Size');

      // expect: #icon-button has aria-label 'Settings' and its icon element has aria-hidden 'true'.
      const iconButton = page.locator('#icon-button');
      await expect(iconButton).toHaveAttribute('aria-label', 'Settings');
      await expect(iconButton.locator('i')).toHaveAttribute('aria-hidden', 'true');

      // expect: #icon-link has aria-label 'Home', href '/accessibility_issues?fixed=true' and an aria-hidden icon.
      const iconLink = page.locator('#icon-link');
      await expect(iconLink).toHaveAttribute('aria-label', 'Home');
      await expect(iconLink).toHaveAttribute('href', '/accessibility_issues?fixed=true');
      await expect(iconLink.locator('i')).toHaveAttribute('aria-hidden', 'true');

      // expect: #bad-role has role 'button'.
      await expect(page.locator('#bad-role')).toHaveAttribute('role', 'button');

      // expect: #skipped-heading is an H4 with text 'A heading at the right level'.
      const skippedHeading = page.locator('#skipped-heading');
      expect(await skippedHeading.evaluate((el) => el.tagName)).toBe('H4');
      await expect(skippedHeading).toHaveText('A heading at the right level');

      // expect: #faint-text has computed color rgb(89, 89, 89) and text 'This text is easy to read.'.
      await expect(page.locator('#faint-text')).toHaveCSS('color', 'rgb(89, 89, 89)');
      await expect(page.locator('#faint-text')).toHaveText('This text is easy to read.');
    });

    await test.step('Probe the accessibility tree with Playwright role locators.', async () => {
      // expect: getByRole('img', { name: 'Profile photo' }) matches 1 element.
      await expect(page.getByRole('img', { name: 'Profile photo', exact: true })).toHaveCount(1);

      // expect: getByRole('textbox', { name: 'Search' }) matches 1 element.
      await expect(page.getByRole('textbox', { name: 'Search', exact: true })).toHaveCount(1);

      // expect: getByRole('combobox', { name: 'Size' }) matches 1 element.
      await expect(page.getByRole('combobox', { name: 'Size', exact: true })).toHaveCount(1);

      // expect: getByRole('button', { name: 'Settings' }) matches 1 element.
      await expect(page.getByRole('button', { name: 'Settings', exact: true })).toHaveCount(1);

      // expect: getByRole('link', { name: 'Home' }) matches 1 element.
      await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveCount(1);

      // expect: getByRole('button', { name: 'A div acting as a button' }) matches 1 element.
      await expect(
        page.getByRole('button', { name: 'A div acting as a button', exact: true }),
      ).toHaveCount(1);
    });
  });
});
