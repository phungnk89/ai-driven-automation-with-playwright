// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Broken variant (default)', () => {
  test('Initial broken page and known-issues table', async ({ page }) => {
    await test.step('Navigate to /accessibility_issues.', async () => {
      await page.goto('/accessibility_issues');

      // expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/accessibility_issues.
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL('/accessibility_issues');

      // expect: The content heading is an H3 'Accessibility Issues'.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Accessibility Issues' }),
      ).toBeVisible();

      // expect: #mode reads 'This page has accessibility issues on purpose, for testing scanners such as axe. Show the fixed page.'
      await expect(page.locator('#mode')).toHaveText(
        'This page has accessibility issues on purpose, for testing scanners such as axe. Show the fixed page.',
      );

      // expect: The #mode link has text 'Show the fixed page' and href '/accessibility_issues?fixed=true'.
      const modeLink = page.locator('#mode a');
      await expect(modeLink).toHaveText('Show the fixed page');
      await expect(modeLink).toHaveAttribute('href', '/accessibility_issues?fixed=true');
    });

    await test.step('Inspect the #known-issues table.', async () => {
      const table = page.locator('#known-issues');

      // expect: The table has headers 'axe rule', 'Element' and 'Problem'.
      await expect(table.locator('thead th')).toHaveText(['axe rule', 'Element', 'Problem']);

      // expect: The tbody has exactly 8 rows.
      const rows = table.locator('tbody tr');
      await expect(rows).toHaveCount(8);

      // expect: The data-rule values in order are image-alt, label, select-name, button-name, link-name, color-contrast, aria-roles, heading-order.
      expect(
        await rows.evaluateAll((elements) => elements.map((row) => row.getAttribute('data-rule'))),
      ).toEqual([
        'image-alt',
        'label',
        'select-name',
        'button-name',
        'link-name',
        'color-contrast',
        'aria-roles',
        'heading-order',
      ]);

      // expect: The row for image-alt references '#profile-image' and 'Image without alt text'.
      const imageAltRow = table.locator('tbody tr[data-rule="image-alt"]');
      await expect(imageAltRow).toContainText('#profile-image');
      await expect(imageAltRow).toContainText('Image without alt text');
    });

    await test.step('Inspect the heading sequence in #content.', async () => {
      const headings = page.locator(
        '#content h1, #content h2, #content h3, #content h4, #content h5, #content h6',
      );

      // expect: The headings are H3 'Accessibility Issues' followed by H6 'A heading that skips levels'.
      expect(
        await headings.evaluateAll((elements) =>
          elements.map((el) => el.tagName + ':' + el.textContent?.trim()),
        ),
      ).toEqual(['H3:Accessibility Issues', 'H6:A heading that skips levels']);

      // expect: There is no H4 or H5 in the content, so the heading level jumps from 3 to 6.
      await expect(page.locator('#content h4, #content h5')).toHaveCount(0);
    });
  });
});
