// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side example filter', () => {
  test('No matches shows the empty-state message', async ({ page }) => {
    await page.goto('/');
    const items = page.locator('#content ul li');
    const visibleItems = page.locator('#content ul li:visible');
    const empty = page.locator('#example-filter-empty');
    const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });

    await test.step("Navigate to '/' and type 'zzzz' into the filter.", async () => {
      await filterInput.fill('zzzz');

      // expect: The input value is 'zzzz'.
      await expect(filterInput).toHaveValue('zzzz');

      // expect: All 76 li elements are hidden and zero list items are visible.
      await expect(items).toHaveCount(76);
      await expect(page.locator('#content ul li[hidden]')).toHaveCount(76);
      await expect(visibleItems).toHaveCount(0);

      // expect: #example-filter-empty is visible and its text is exactly 'No examples match.'.
      await expect(empty).toBeVisible();
      expect((await empty.textContent())?.trim()).toBe('No examples match.');

      // expect: The hidden attribute has been removed from #example-filter-empty.
      await expect(empty).not.toHaveAttribute('hidden');
    });

    await test.step("Replace the value with 'file'.", async () => {
      await filterInput.fill('file');

      // expect: Exactly 4 items are visible: 'File Download', 'File Upload', 'Modern File Download' and 'Secure File Download'.
      await expect(visibleItems).toHaveCount(4);
      const visibleNames = (await visibleItems.allTextContents()).map((text) => text.trim());
      expect(visibleNames).toHaveLength(4);
      expect(visibleNames).toEqual(
        expect.arrayContaining([
          'File Download',
          'File Upload',
          'Modern File Download',
          'Secure File Download',
        ]),
      );

      // expect: #example-filter-empty is hidden again.
      await expect(empty).toBeHidden();
    });
  });
});
