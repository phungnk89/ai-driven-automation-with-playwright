// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Siblings section', () => {
  test('Sibling tiers are deeply nested parent chains', async ({ page }) => {
    let sibling: (id: string) => import('@playwright/test').Locator;

    await test.step('Navigate to /large.', async () => {
      await page.goto('/large');
      sibling = (id: string) => page.locator(`[id="${id}"]`);

      // expect: `[id="sibling-1.1"]` has classes `parent large-12 columns tier-1 item-1`.
      await expect(sibling('sibling-1.1')).toHaveClass('parent large-12 columns tier-1 item-1');

      // expect: `[id="sibling-1.2"]` has classes `large-12 tier-1 item-2` and exact text '1.2'.
      await expect(sibling('sibling-1.2')).toHaveClass('large-12 tier-1 item-2');
      await expect(sibling('sibling-1.2')).toHaveText('1.2');

      // expect: `[id="sibling-1.3"]` has classes `large-12 tier-1 item-3` and exact text '1.3'.
      await expect(sibling('sibling-1.3')).toHaveClass('large-12 tier-1 item-3');
      await expect(sibling('sibling-1.3')).toHaveText('1.3');
    });

    await test.step('Check parent-child relations for the first tiers.', async () => {
      const childIds = async (id: string) =>
        sibling(id).evaluate((element) => Array.from(element.children).map((child) => child.id));

      // expect: `[id="sibling-1.2"]`, `[id="sibling-1.3"]` and `[id="sibling-2.1"]` are direct children of `[id="sibling-1.1"]`.
      expect(await childIds('sibling-1.1')).toEqual(['sibling-1.2', 'sibling-1.3', 'sibling-2.1']);

      // expect: `[id="sibling-2.1"]` has classes `parent large-12 columns tier-2 item-1`.
      await expect(sibling('sibling-2.1')).toHaveClass('parent large-12 columns tier-2 item-1');

      // expect: `[id="sibling-2.2"]`, `[id="sibling-2.3"]` and `[id="sibling-3.1"]` are direct children of `[id="sibling-2.1"]`.
      expect(await childIds('sibling-2.1')).toEqual(['sibling-2.2', 'sibling-2.3', 'sibling-3.1']);
    });

    await test.step('Check the deepest tier.', async () => {
      // expect: `[id="sibling-50.1"]` has classes `parent large-12 columns tier-50 item-1` and contains `[id="sibling-50.2"]` and `[id="sibling-50.3"]`.
      await expect(sibling('sibling-50.1')).toHaveClass('parent large-12 columns tier-50 item-1');
      await expect(sibling('sibling-50.1').locator('[id="sibling-50.2"]')).toHaveCount(1);
      await expect(sibling('sibling-50.1').locator('[id="sibling-50.3"]')).toHaveCount(1);

      // expect: `[id="sibling-50.2"]` has exact text '50.2' and `[id="sibling-50.3"]` has exact text '50.3'.
      await expect(sibling('sibling-50.2')).toHaveText('50.2');
      await expect(sibling('sibling-50.3')).toHaveText('50.3');
    });

    await test.step('Measure ancestor counts before `#content`.', async () => {
      const divAncestors = (id: string) =>
        sibling(id).evaluate((element) => {
          let count = 0;
          let node = element.parentElement;
          while (node && node.id !== 'content') {
            if (node.tagName === 'DIV') {
              count++;
            }
            node = node.parentElement;
          }
          return count;
        });

      // expect: `[id="sibling-1.1"]` has 53 `<div>` ancestors.
      expect(await divAncestors('sibling-1.1')).toBe(53);

      // expect: `[id="sibling-1.2"]`, `[id="sibling-1.3"]` and `[id="sibling-2.1"]` each have 54 `<div>` ancestors.
      expect(await divAncestors('sibling-1.2')).toBe(54);
      expect(await divAncestors('sibling-1.3')).toBe(54);
      expect(await divAncestors('sibling-2.1')).toBe(54);

      // expect: `[id="sibling-50.1"]` has 102 `<div>` ancestors.
      expect(await divAncestors('sibling-50.1')).toBe(102);

      // expect: `[id="sibling-50.3"]` has 103 `<div>` ancestors, the maximum among sibling elements.
      expect(await divAncestors('sibling-50.3')).toBe(103);
      const allAncestorCounts = await page.locator('[id^="sibling-"]').evaluateAll((elements) =>
        elements.map((element) => {
          let count = 0;
          let node = element.parentElement;
          while (node && node.id !== 'content') {
            if (node.tagName === 'DIV') {
              count++;
            }
            node = node.parentElement;
          }
          return { id: element.id, count };
        }),
      );
      const maxCount = Math.max(...allAncestorCounts.map((entry) => entry.count));
      expect(maxCount).toBe(103);
      expect(allAncestorCounts.find((entry) => entry.id === 'sibling-50.3')?.count).toBe(103);
    });
  });
});
