// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side example filter', () => {
  test('Filter does not submit and resets on reload', async ({ page }) => {
    await page.goto('/');
    const visibleItems = page.locator('#content ul li:visible');
    const empty = page.locator('#example-filter-empty');
    const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });

    let visibleNames: string[];

    await test.step("Navigate to '/' and type 'auth' into the filter.", async () => {
      await filterInput.fill('auth');

      // expect: Exactly 4 items are visible: 'Basic Auth', 'Digest Authentication', 'Form Authentication' and 'Secure File Download'.
      await expect(visibleItems).toHaveCount(4);
      visibleNames = (await visibleItems.allTextContents()).map((text) => text.trim());
      expect(visibleNames).toHaveLength(4);
      expect(visibleNames).toEqual(
        expect.arrayContaining([
          'Basic Auth (user and pass: admin)',
          'Digest Authentication (user and pass: admin)',
          'Form Authentication',
          'Secure File Download',
        ]),
      );
    });

    await test.step('Press Enter in the filter input.', async () => {
      const urlBeforeEnter = page.url();
      await filterInput.press('Enter');

      // expect: The URL is still https://the-internet.herokuapp.com/ with no query string or hash.
      await expect(page).toHaveURL('/');
      expect(page.url()).toBe(urlBeforeEnter);

      // expect: No navigation occurs and the same 4 items remain visible.
      await expect(visibleItems).toHaveCount(4);
      expect((await visibleItems.allTextContents()).map((text) => text.trim())).toEqual(
        visibleNames,
      );
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: The filter input is empty.
      await expect(filterInput).toHaveValue('');

      // expect: All 76 items are visible and #example-filter-empty is hidden.
      await expect(visibleItems).toHaveCount(76);
      await expect(empty).toBeHidden();
    });
  });
});
