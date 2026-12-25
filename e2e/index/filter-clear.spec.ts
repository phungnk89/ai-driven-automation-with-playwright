// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side example filter', () => {
  test('Clearing the filter restores all examples', async ({ page }) => {
    await page.goto('/');
    const visibleItems = page.locator('#content ul li:visible');
    const empty = page.locator('#example-filter-empty');
    const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });

    await test.step("Navigate to '/' and type 'zzzz' so the empty state is shown.", async () => {
      await filterInput.fill('zzzz');

      // expect: Zero items are visible and #example-filter-empty is visible.
      await expect(visibleItems).toHaveCount(0);
      await expect(empty).toBeVisible();
    });

    await test.step("Clear the input with fill('').", async () => {
      await filterInput.fill('');

      // expect: The input value is empty.
      await expect(filterInput).toHaveValue('');

      // expect: All 76 items are visible and #example-filter-empty is hidden.
      await expect(visibleItems).toHaveCount(76);
      await expect(empty).toBeHidden();
    });

    await test.step('Type three spaces into the input.', async () => {
      await filterInput.fill('   ');

      // expect: Whitespace-only input is treated as empty: all 76 items remain visible and the empty message stays hidden.
      await expect(visibleItems).toHaveCount(76);
      await expect(empty).toBeHidden();
    });

    await test.step("Type 'zzzz' again, then press Escape while the input is focused.", async () => {
      await filterInput.fill('zzzz');
      await expect(filterInput).toHaveValue('zzzz');
      await filterInput.press('Escape');

      // expect: Chromium clears the search input natively: the value becomes empty.
      await expect(filterInput).toHaveValue('');

      // expect: All 76 items are visible and #example-filter-empty is hidden.
      await expect(visibleItems).toHaveCount(76);
      await expect(empty).toBeHidden();
    });
  });
});
