// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Real drag and drop interactions', () => {
  test('Dropping outside the tiles does not swap and resets the visual state', async ({ page }) => {
    await page.goto('/drag_and_drop');

    await test.step('Navigate to /drag_and_drop and perform a manual drag with the mouse: move to the centre of #column-a, mouse.down(), m...', async () => {
      const aBox = await page.locator('#column-a').boundingBox();
      const headingBox = await page
        .getByRole('heading', { level: 3, name: 'Drag and Drop' })
        .boundingBox();
      expect(aBox).not.toBeNull();
      expect(headingBox).not.toBeNull();
      const aCenterX = aBox!.x + aBox!.width / 2;
      const aCenterY = aBox!.y + aBox!.height / 2;
      const headingCenterX = headingBox!.x + headingBox!.width / 2;
      const headingCenterY = headingBox!.y + headingBox!.height / 2;

      await page.mouse.move(aCenterX, aCenterY);
      await page.mouse.down();
      await page.mouse.move(aCenterX + 25, aCenterY, { steps: 5 });
      await page.mouse.move(headingCenterX, headingCenterY, { steps: 5 });

      // expect: Mid-drag, #column-a has inline opacity '0.4' (source is dimmed).
      const opacityMidDrag = await page
        .locator('#column-a')
        .evaluate((el) => (el as HTMLElement).style.opacity);
      expect(opacityMidDrag).toBe('0.4');

      // expect: Neither tile has the 'over' class (the pointer is outside both tiles).
      await expect(page.locator('.over')).toHaveCount(0);

      // expect: The letters are still column-a = 'A' and column-b = 'B'.
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');
    });

    await test.step('Release the mouse button over the heading.', async () => {
      await page.mouse.up();

      // expect: The drop is not handled: column-a stays 'A' and column-b stays 'B'.
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');

      // expect: #column-a opacity is restored to '1' and no 'over' class remains (dragend cleanup).
      const opacityAfterDrop = await page
        .locator('#column-a')
        .evaluate((el) => (el as HTMLElement).style.opacity);
      expect(opacityAfterDrop).toBe('1');
      await expect(page.locator('.over')).toHaveCount(0);

      // expect: The page URL is unchanged.
      await expect(page).toHaveURL('/drag_and_drop');
    });
  });
});
