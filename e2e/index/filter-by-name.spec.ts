// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side example filter', () => {
  test('Filter by example name is case-insensitive', async ({ page }) => {
    // 1. Navigate to '/'.
    await page.goto('/');
    const items = page.locator('#content ul li');
    const visibleItems = page.locator('#content ul li:visible');
    const empty = page.locator('#example-filter-empty');
    const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });

    // expect: All 76 list items are visible and #example-filter-empty is hidden.
    await expect(visibleItems).toHaveCount(76);
    await expect(empty).toBeHidden();

    // 2. Type 'dropdown' into the Filter examples searchbox.
    await filterInput.fill('dropdown');

    // expect: The input value is 'dropdown'.
    await expect(filterInput).toHaveValue('dropdown');

    // expect: Exactly 3 list items are visible: 'Dropdown', 'Custom Dropdown' and 'Multiple Select Dropdown'.
    await expect(visibleItems).toHaveCount(3);
    const visibleNames = (await visibleItems.allTextContents()).map((text) => text.trim());
    expect(visibleNames).toHaveLength(3);
    expect(visibleNames).toEqual(
      expect.arrayContaining(['Dropdown', 'Custom Dropdown', 'Multiple Select Dropdown']),
    );

    // expect: The other 73 list items are hidden but still present in the DOM.
    await expect(items).toHaveCount(76);
    await expect(page.locator('#content ul li[hidden]')).toHaveCount(73);
    await expect(page.locator('#content ul li:not([hidden])')).toHaveCount(3);

    // expect: #example-filter-empty remains hidden.
    await expect(empty).toBeHidden();

    // 3. Replace the value with 'DROPDOWN'.
    await filterInput.fill('DROPDOWN');

    // expect: The same 3 items are visible, proving matching is case-insensitive.
    await expect(visibleItems).toHaveCount(3);
    expect((await visibleItems.allTextContents()).map((text) => text.trim())).toEqual(visibleNames);

    // expect: All 76 li elements are still present in the DOM.
    await expect(items).toHaveCount(76);
  });
});
