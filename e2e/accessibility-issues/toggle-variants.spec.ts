// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant switching and edge cases', () => {
  test('Toggle links switch between broken and fixed variants', async ({ page }) => {
    await test.step("Navigate to /accessibility_issues and click the 'Show the fixed page' link.", async () => {
      await page.goto('/accessibility_issues');
      await page.getByRole('link', { name: 'Show the fixed page' }).click();

      // expect: The URL becomes /accessibility_issues?fixed=true.
      await expect(page).toHaveURL('/accessibility_issues?fixed=true');

      // expect: #mode text changes to 'All issues on this page are fixed. Show the page with issues.'
      await expect(page.locator('#mode')).toHaveText(
        'All issues on this page are fixed. Show the page with issues.',
      );

      // expect: #profile-image alt becomes 'Profile photo' and #bad-role role becomes 'button'.
      await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
      await expect(page.locator('#bad-role')).toHaveAttribute('role', 'button');
    });

    await test.step("Click the 'Show the page with issues' link on the fixed page.", async () => {
      await page.getByRole('link', { name: 'Show the page with issues' }).click();

      // expect: The URL becomes /accessibility_issues.
      await expect(page).toHaveURL('/accessibility_issues');

      // expect: #mode text changes back to the broken description.
      await expect(page.locator('#mode')).toHaveText(
        'This page has accessibility issues on purpose, for testing scanners such as axe. Show the fixed page.',
      );

      // expect: #profile-image has no alt and #bad-role role is 'buton' again.
      expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();
      await expect(page.locator('#bad-role')).toHaveAttribute('role', 'buton');
    });
  });
});
