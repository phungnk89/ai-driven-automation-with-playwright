// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Real drag and drop interactions', () => {
  test('Clicking or double-clicking tiles does not swap them (negative)', async ({ page }) => {
    await test.step('Navigate to /drag_and_drop and click #column-a, then double-click #column-b.', async () => {
      await page.goto('/drag_and_drop');
      await page.locator('#column-a').click();
      await page.locator('#column-b').dblclick();

      // expect: No letters change: column-a is 'A' and column-b is 'B'.
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');

      // expect: No drag state is applied: neither tile has class 'over' and no inline opacity is set.
      const stateAfterClicks = await page.evaluate(() => {
        const a = document.querySelector('#column-a') as HTMLElement;
        const b = document.querySelector('#column-b') as HTMLElement;
        return {
          aOver: a.classList.contains('over'),
          bOver: b.classList.contains('over'),
          aOpacity: a.style.opacity,
          bOpacity: b.style.opacity,
        };
      });
      expect(stateAfterClicks.aOver).toBe(false);
      expect(stateAfterClicks.bOver).toBe(false);
      expect(stateAfterClicks.aOpacity).toBe('');
      expect(stateAfterClicks.bOpacity).toBe('');
    });

    await test.step('Click and hold #column-a, move the pointer a few pixels (less than a drag) and release, still inside #column-a.', async () => {
      const aBox = await page.locator('#column-a').boundingBox();
      expect(aBox).not.toBeNull();
      const aCenterX = aBox!.x + aBox!.width / 2;
      const aCenterY = aBox!.y + aBox!.height / 2;
      await page.mouse.move(aCenterX, aCenterY);
      await page.mouse.down();
      await page.mouse.move(aCenterX + 10, aCenterY, { steps: 5 });
      await page.mouse.up();

      // expect: No swap occurs (dropping on the same tile does not swap); letters remain 'A' and 'B'.
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');

      // expect: Any transient opacity from starting a drag is restored to '1' by dragend.
      const opacityAfter = await page
        .locator('#column-a')
        .evaluate((el) => (el as HTMLElement).style.opacity);
      expect(opacityAfter).toBe('1');
      await expect(page.locator('.over')).toHaveCount(0);
    });
  });
});
