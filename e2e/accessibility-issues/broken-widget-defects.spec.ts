// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Broken variant (default)', () => {
  test('Broken widgets expose the documented accessibility defects', async ({ page }) => {
    await test.step('Navigate to /accessibility_issues and inspect each widget in #widgets.', async () => {
      await page.goto('/accessibility_issues');
      await expect(
        page.getByRole('heading', { level: 3, name: 'Accessibility Issues' }),
      ).toBeVisible();

      // expect: #profile-image has no alt attribute.
      expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();

      // expect: #search-input has no associated label and no aria-label or aria-labelledby.
      const searchInput = page.locator('#search-input');
      await expect(searchInput).toHaveCount(1);
      await expect(page.locator('label[for="search-input"]')).toHaveCount(0);
      expect(await searchInput.getAttribute('aria-label')).toBeNull();
      expect(await searchInput.getAttribute('aria-labelledby')).toBeNull();

      // expect: #size-select has no associated label and no aria-label or aria-labelledby.
      const sizeSelect = page.locator('#size-select');
      await expect(sizeSelect).toHaveCount(1);
      await expect(page.locator('label[for="size-select"]')).toHaveCount(0);
      expect(await sizeSelect.getAttribute('aria-label')).toBeNull();
      expect(await sizeSelect.getAttribute('aria-labelledby')).toBeNull();

      // expect: #icon-button has no text content other than the icon glyph and no aria-label.
      const iconButton = page.locator('#icon-button');
      expect((await iconButton.textContent())?.trim()).toBe('');
      expect(await iconButton.getAttribute('aria-label')).toBeNull();

      // expect: #icon-link has no text content other than the icon glyph, no aria-label and href '/accessibility_issues'.
      const iconLink = page.locator('#icon-link');
      expect((await iconLink.textContent())?.trim()).toBe('');
      expect(await iconLink.getAttribute('aria-label')).toBeNull();
      await expect(iconLink).toHaveAttribute('href', '/accessibility_issues');

      // expect: #faint-text has computed color rgb(204, 204, 204) and text 'This text is hard to read.'.
      const faintText = page.locator('#faint-text');
      await expect(faintText).toHaveCSS('color', 'rgb(204, 204, 204)');
      await expect(faintText).toHaveText('This text is hard to read.');

      // expect: #bad-role has role 'buton' (misspelled) and tabindex '0'.
      const badRole = page.locator('#bad-role');
      await expect(badRole).toHaveAttribute('role', 'buton');
      await expect(badRole).toHaveAttribute('tabindex', '0');

      // expect: #skipped-heading is an H6 with text 'A heading that skips levels'.
      const skippedHeading = page.locator('#skipped-heading');
      await expect(skippedHeading).toHaveCount(1);
      expect(await skippedHeading.evaluate((el) => el.tagName)).toBe('H6');
      await expect(skippedHeading).toHaveText('A heading that skips levels');
    });

    await test.step('Probe the accessibility tree with Playwright role locators.', async () => {
      // expect: getByRole('img', { name: 'Profile photo' }) matches 0 elements (the image has no alt, so it is not exposed as an image).
      await expect(page.getByRole('img', { name: 'Profile photo', exact: true })).toHaveCount(0);

      // expect: getByRole('textbox', { name: 'Search' }) matches 0 elements.
      await expect(page.getByRole('textbox', { name: 'Search', exact: true })).toHaveCount(0);

      // expect: getByRole('combobox', { name: 'Size' }) matches 0 elements.
      await expect(page.getByRole('combobox', { name: 'Size', exact: true })).toHaveCount(0);

      // expect: getByRole('button', { name: 'Settings' }) matches 0 elements.
      await expect(page.getByRole('button', { name: 'Settings', exact: true })).toHaveCount(0);

      // expect: getByRole('link', { name: 'Home' }) matches 0 elements.
      await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveCount(0);

      // expect: getByRole('button', { name: 'A div acting as a button' }) matches 0 elements.
      await expect(
        page.getByRole('button', { name: 'A div acting as a button', exact: true }),
      ).toHaveCount(0);
    });
  });
});
