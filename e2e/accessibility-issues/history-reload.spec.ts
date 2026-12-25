// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant switching and edge cases', () => {
  test('Reload and history preserve the selected variant', async ({ page }) => {
    await test.step('Navigate to /accessibility_issues?fixed=true and reload.', async () => {
      await page.goto('/accessibility_issues?fixed=true');
      await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
      await page.reload();

      // expect: After the reload the fixed variant is still shown.
      await expect(page).toHaveURL('/accessibility_issues?fixed=true');
      await expect(page.locator('#bad-role')).toHaveAttribute('role', 'button');

      // expect: #profile-image alt is still 'Profile photo' and #mode still reports the fixed page.
      await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
      await expect(page.locator('#mode')).toContainText('All issues on this page are fixed');
    });

    await test.step('Navigate to /accessibility_issues, click the toggle link, then use browser back and forward.', async () => {
      await page.goto('/accessibility_issues');
      await page.getByRole('link', { name: 'Show the fixed page' }).click();
      await expect(page).toHaveURL('/accessibility_issues?fixed=true');

      await page.goBack();

      // expect: After back, the URL is /accessibility_issues and the broken variant is shown (no alt on #profile-image).
      await expect(page).toHaveURL('/accessibility_issues');
      await expect(page.locator('#mode')).toContainText(
        'This page has accessibility issues on purpose',
      );
      expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();

      await page.goForward();

      // expect: After forward, the URL is /accessibility_issues?fixed=true and the fixed variant is shown (alt 'Profile photo').
      await expect(page).toHaveURL('/accessibility_issues?fixed=true');
      await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
      await expect(page.locator('#mode')).toContainText('All issues on this page are fixed');
    });
  });
});
