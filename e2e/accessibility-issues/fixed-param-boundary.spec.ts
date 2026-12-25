// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const NON_FIXED_QUERIES = [
  '?fixed=false',
  '?fixed=1',
  '?fixed=0',
  '?fixed=TRUE',
  '?fixed=yes',
  '?fixed',
  '?other=1',
];

test.describe('Variant switching and edge cases', () => {
  test('Only the exact fixed=true parameter enables the fixed variant', async ({ page }) => {
    await test.step('Navigate to each of /accessibility_issues?fixed=false, ?fixed=1, ?fixed=0, ?fixed=TRUE, ?fixed=yes, ?fixed and ?other=1.', async () => {
      for (const query of NON_FIXED_QUERIES) {
        await page.goto('/accessibility_issues' + query);

        // expect: Every one of these URLs renders the broken variant.
        await expect(page).toHaveURL('/accessibility_issues' + query);
        await expect(page.locator('#mode a')).toHaveText('Show the fixed page');

        // expect: #mode contains 'This page has accessibility issues on purpose'.
        await expect(page.locator('#mode')).toContainText(
          'This page has accessibility issues on purpose',
        );

        // expect: #profile-image has no alt, #bad-role role is 'buton', #skipped-heading is an H6, and the #mode link points to /accessibility_issues?fixed=true.
        expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();
        await expect(page.locator('#bad-role')).toHaveAttribute('role', 'buton');
        expect(await page.locator('#skipped-heading').evaluate((el) => el.tagName)).toBe('H6');
        await expect(page.locator('#mode a')).toHaveAttribute(
          'href',
          '/accessibility_issues?fixed=true',
        );
      }
    });

    await test.step('Navigate to /accessibility_issues?fixed=true.', async () => {
      await page.goto('/accessibility_issues?fixed=true');

      // expect: The fixed variant is rendered.
      await expect(page.locator('#bad-role')).toHaveAttribute('role', 'button');
      await expect(page.locator('#skipped-heading')).toHaveText('A heading at the right level');

      // expect: #mode contains 'All issues on this page are fixed' and #profile-image alt is 'Profile photo'.
      await expect(page.locator('#mode')).toContainText('All issues on this page are fixed');
      await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
    });
  });
});
