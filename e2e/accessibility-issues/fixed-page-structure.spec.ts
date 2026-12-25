// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Fixed variant (?fixed=true)', () => {
  test('Fixed page structure and known-issues table', async ({ page }) => {
    await test.step('Navigate to /accessibility_issues?fixed=true.', async () => {
      await page.goto('/accessibility_issues?fixed=true');

      // expect: The page title is 'The Internet' and the URL keeps '?fixed=true'.
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL('/accessibility_issues?fixed=true');

      // expect: The content heading is an H3 'Accessibility Issues'.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Accessibility Issues' }),
      ).toBeVisible();

      // expect: #mode reads 'All issues on this page are fixed. Show the page with issues.'
      await expect(page.locator('#mode')).toHaveText(
        'All issues on this page are fixed. Show the page with issues.',
      );

      // expect: The #mode link has text 'Show the page with issues' and href '/accessibility_issues'.
      const modeLink = page.locator('#mode a');
      await expect(modeLink).toHaveText('Show the page with issues');
      await expect(modeLink).toHaveAttribute('href', '/accessibility_issues');
    });

    await test.step('Inspect the #known-issues table and heading sequence.', async () => {
      const table = page.locator('#known-issues');

      // expect: The table still has the same 3 headers and 8 data-rule rows as the broken variant.
      await expect(table.locator('thead th')).toHaveText(['axe rule', 'Element', 'Problem']);
      const rows = table.locator('tbody tr');
      await expect(rows).toHaveCount(8);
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

      // expect: The content headings are H3 'Accessibility Issues' followed by H4 'A heading at the right level'.
      const headings = page.locator(
        '#content h1, #content h2, #content h3, #content h4, #content h5, #content h6',
      );
      expect(
        await headings.evaluateAll((elements) =>
          elements.map((el) => el.tagName + ':' + el.textContent?.trim()),
        ),
      ).toEqual(['H3:Accessibility Issues', 'H4:A heading at the right level']);

      // expect: No H6 heading remains in #content.
      await expect(page.locator('#content h6')).toHaveCount(0);
    });
  });
});
