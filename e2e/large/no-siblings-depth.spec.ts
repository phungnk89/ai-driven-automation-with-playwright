// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and deep nesting', () => {
  test('No Siblings is nested 50 div levels deep under its parent', async ({ page }) => {
    let noSiblings: import('@playwright/test').Locator;

    await test.step('Navigate to /large.', async () => {
      await page.goto('/large');
      noSiblings = page.locator('#no-siblings');

      // expect: `#no-siblings` is visible and has exact text 'No siblings'.
      await expect(noSiblings).toBeVisible();
      await expect(noSiblings).toHaveText('No siblings');
    });

    await test.step('Evaluate the ancestor chain of `#no-siblings` up to `#content`.', async () => {
      const ancestry = await noSiblings.evaluate((element) => {
        const parent = element.parentElement!;
        let wrapperCount = 0;
        let node: Element | null = parent;
        while (node && !node.matches('div.parent')) {
          if (node.tagName === 'DIV') {
            wrapperCount++;
          }
          node = node.parentElement;
        }
        const parentOfParent = node;
        let divAncestors = 0;
        let ancestor: Element | null = parent;
        while (ancestor && ancestor.id !== 'content') {
          if (ancestor.tagName === 'DIV') {
            divAncestors++;
          }
          ancestor = ancestor.parentElement;
        }
        return {
          immediateParentTag: parent.tagName,
          reachedDivParent: parentOfParent?.matches('div.parent') ?? false,
          parentOfDivParentIsExample:
            parentOfParent?.parentElement?.matches('div.example') ?? false,
          wrapperCount,
          divAncestorsBeforeContent: divAncestors,
        };
      });

      // expect: The immediate parent is `div.parent`, whose parent is `div.example`.
      // The live DOM wraps #no-siblings in 50 divs inside div.parent, whose parent is div.example.
      expect(ancestry.immediateParentTag).toBe('DIV');
      expect(ancestry.reachedDivParent).toBe(true);
      expect(ancestry.parentOfDivParentIsExample).toBe(true);

      // expect: Between `#no-siblings` and `div.parent` there are exactly 50 wrapper `<div>` elements.
      expect(ancestry.wrapperCount).toBe(50);

      // expect: There are 52 `<div>` ancestors before `#content` (50 wrappers + `div.parent` + `div.example`).
      expect(ancestry.divAncestorsBeforeContent).toBe(52);

      // expect: There is only one element with text 'No siblings' (strict locator `getByText('No siblings, { exact: true })` resolves to a single node).
      await expect(page.getByText('No siblings', { exact: true })).toHaveCount(1);
    });
  });
});
