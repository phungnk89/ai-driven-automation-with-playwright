// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side example filter', () => {
  test('Filter matches descriptions and literal substrings, not URLs', async ({ page }) => {
    let visibleItems: import('@playwright/test').Locator;
    let empty: import('@playwright/test').Locator;
    let filterInput: import('@playwright/test').Locator;

    await test.step("Navigate to '/' and type 'scanners' into the filter.", async () => {
      await page.goto('/');
      visibleItems = page.locator('#content ul li:visible');
      empty = page.locator('#example-filter-empty');
      filterInput = page.getByRole('searchbox', { name: 'Filter examples' });
      await filterInput.fill('scanners');

      // expect: Exactly one item is visible: 'Accessibility Issues'.
      await expect(visibleItems).toHaveCount(1);
      await expect(visibleItems.first().locator('a')).toHaveText('Accessibility Issues');

      // expect: It matches because its data-description contains 'scanners' even though its name does not.
      await expect(visibleItems.first()).toHaveAttribute('data-description', /scanners/i);
      expect((await visibleItems.first().locator('a').textContent()) ?? '').not.toMatch(
        /scanners/i,
      );
    });

    await test.step("Replace the value with 'AXE'.", async () => {
      await filterInput.fill('AXE');

      // expect: The same single item 'Accessibility Issues' is visible (case-insensitive description match).
      await expect(visibleItems).toHaveCount(1);
      await expect(visibleItems.first().locator('a')).toHaveText('Accessibility Issues');
      await expect(visibleItems.first()).toHaveAttribute('data-description', /axe/i);
    });

    await test.step("Replace the value with 'a/b'.", async () => {
      await filterInput.fill('a/b');

      // expect: Exactly one item is visible: 'A/B Testing'.
      await expect(visibleItems).toHaveCount(1);
      await expect(visibleItems.first().locator('a')).toHaveText('A/B Testing');

      // expect: The slash is treated as a literal character, not as a regular expression.
      // If 'a/b' were treated as a regex, items containing 'a' or 'b' would match; only 'A/B Testing' does.
      expect((await visibleItems.first().locator('a').textContent()) ?? '').toContain('/');
    });

    await test.step("Replace the value with 'shadowdom'.", async () => {
      await filterInput.fill('shadowdom');

      // expect: No items are visible and #example-filter-empty is shown, because URL slugs and href values are not searched.
      await expect(visibleItems).toHaveCount(0);
      await expect(empty).toBeVisible();
    });

    await test.step("Replace the value with 'shadow dom'.", async () => {
      await filterInput.fill('shadow dom');

      // expect: Exactly 3 items are visible: 'Advanced Iframes', 'Advanced Shadow DOM' and 'Shadow DOM' (the Advanced Iframes description also contains 'shadow DOM').
      await expect(visibleItems).toHaveCount(3);
      const visibleNames = (await visibleItems.allTextContents()).map((text) => text.trim());
      expect(visibleNames).toHaveLength(3);
      expect(visibleNames).toEqual(
        expect.arrayContaining(['Advanced Iframes', 'Advanced Shadow DOM', 'Shadow DOM']),
      );
    });
  });
});
