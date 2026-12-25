// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Persistence and accessibility', () => {
  test('Tiles are not keyboard operable (negative)', async ({ page }) => {
    await test.step('Navigate to /drag_and_drop and inspect focusability of the tiles.', async () => {
      await page.goto('/drag_and_drop');
      const focusability = await page.evaluate(() => {
        const inspect = (id: string) => {
          const el = document.querySelector(id) as HTMLElement;
          el.focus();
          return {
            tagName: el.tagName,
            tabIndex: el.tabIndex,
            hasTabindexAttribute: el.hasAttribute('tabindex'),
            role: el.getAttribute('role'),
            focusable: document.activeElement === el,
          };
        };
        return { a: inspect('#column-a'), b: inspect('#column-b') };
      });

      // expect: #column-a and #column-b are <div> elements with tabIndex -1 and no tabindex attribute, no role and no key event handlers (not keyboard focusable).
      for (const tile of [focusability.a, focusability.b]) {
        expect(tile.tagName).toBe('DIV');
        expect(tile.tabIndex).toBe(-1);
        expect(tile.hasTabindexAttribute).toBe(false);
        expect(tile.role).toBeNull();
        expect(tile.focusable).toBe(false);
      }
    });

    await test.step('Press Tab repeatedly, then press Enter and Space, and inspect the state.', async () => {
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        const activeId = await page.evaluate(() => document.activeElement?.id ?? '');
        expect(activeId).not.toBe('column-a');
        expect(activeId).not.toBe('column-b');
      }
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');

      // expect: Document focus (document.activeElement) is never #column-a or #column-b.
      const activeId = await page.evaluate(() => document.activeElement?.id ?? '');
      expect(activeId).not.toBe('column-a');
      expect(activeId).not.toBe('column-b');

      // expect: The letters remain column-a = 'A' and column-b = 'B' (no swap can be performed from the keyboard).
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');
    });
  });
});
