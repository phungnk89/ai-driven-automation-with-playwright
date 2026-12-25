// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Siblings section', () => {
  test('Siblings section contains 150 sequential sibling ids across 50 tiers', async ({ page }) => {
    let siblingElements: import('@playwright/test').Locator;

    await test.step('Navigate to /large.', async () => {
      await page.goto('/large');
      const siblings = page.locator('#siblings');

      // expect: `#siblings` is visible and has classes `parent large-12 large-centered columns`.
      // Live layout: #siblings has a zero-height box (children are floated), so assert it is attached and rendered visible.
      await expect(siblings).toBeAttached();
      await expect(siblings).toHaveCSS('display', 'block');
      await expect(siblings).toHaveCSS('visibility', 'visible');
      await expect(siblings).toHaveClass('parent large-12 large-centered columns');

      // expect: `#siblings` has exactly one direct child element, `#sibling-1.1`.
      const children = await siblings.evaluate((element) =>
        Array.from(element.children).map((child) => child.id),
      );
      expect(children).toEqual(['sibling-1.1']);
    });

    await test.step('Count all elements whose id starts with `sibling-`.', async () => {
      siblingElements = page.locator('[id^="sibling-"]');

      // expect: There are exactly 150 matching elements.
      await expect(siblingElements).toHaveCount(150);
    });

    await test.step('Read ids in DOM order.', async () => {
      const ids = await siblingElements.evaluateAll((elements) =>
        elements.map((element) => element.id),
      );

      // expect: The sequence starts with `sibling-1.1`, `sibling-1.2`, `sibling-1.3`, `sibling-2.1`.
      expect(ids.slice(0, 4)).toEqual(['sibling-1.1', 'sibling-1.2', 'sibling-1.3', 'sibling-2.1']);

      // expect: The sequence ends with `sibling-50.1`, `sibling-50.2`, `sibling-50.3`.
      expect(ids.slice(-3)).toEqual(['sibling-50.1', 'sibling-50.2', 'sibling-50.3']);

      // expect: Every tier number from 1 to 50 has exactly three ids (`.1`, `.2`, `.3`), with no gaps or duplicates.
      const expectedIds: string[] = [];
      for (let tier = 1; tier <= 50; tier++) {
        for (let item = 1; item <= 3; item++) {
          expectedIds.push(`sibling-${tier}.${item}`);
        }
      }
      expect(ids).toEqual(expectedIds);
      expect(new Set(ids).size).toBe(150);
      for (let tier = 1; tier <= 50; tier++) {
        const tierIds = ids.filter((id) => id.startsWith(`sibling-${tier}.`));
        expect(tierIds).toEqual([`sibling-${tier}.1`, `sibling-${tier}.2`, `sibling-${tier}.3`]);
      }
    });
  });
});
