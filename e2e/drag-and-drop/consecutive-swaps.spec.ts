// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Real drag and drop interactions', () => {
  test('Consecutive swaps alternate and then restore the letters', async ({ page }) => {
    await page.goto('/drag_and_drop');

    await test.step('Navigate to /drag_and_drop and drag #column-a onto #column-b.', async () => {
      await page.locator('#column-a').dragTo(page.locator('#column-b'));

      // expect: #column-a shows 'B' and #column-b shows 'A'.
      await expect(page.locator('#column-a header')).toHaveText('B');
      await expect(page.locator('#column-b header')).toHaveText('A');
    });

    await test.step("Drag #column-b (currently showing 'A') onto #column-a.", async () => {
      await page.locator('#column-b').dragTo(page.locator('#column-a'));

      // expect: #column-a shows 'A' and #column-b shows 'B' again (swap is reversible).
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');

      // expect: No 'over' class remains and no navigation happens.
      await expect(page.locator('.over')).toHaveCount(0);
      await expect(page).toHaveURL('/drag_and_drop');
    });

    await test.step('Drag #column-a onto #column-b once more.', async () => {
      await page.locator('#column-a').dragTo(page.locator('#column-b'));

      // expect: #column-a shows 'B' and #column-b shows 'A'.
      await expect(page.locator('#column-a header')).toHaveText('B');
      await expect(page.locator('#column-b header')).toHaveText('A');

      // expect: Both tiles remain visible, same size and responsive (drag events still attached).
      const aBox = await page.locator('#column-a').boundingBox();
      const bBox = await page.locator('#column-b').boundingBox();
      await expect(page.locator('#column-a')).toBeVisible();
      await expect(page.locator('#column-b')).toBeVisible();
      expect(aBox).not.toBeNull();
      expect(bBox).not.toBeNull();
      expect(aBox!.width).toBeGreaterThan(0);
      expect(aBox!.height).toBeGreaterThan(0);
      expect(aBox!.width).toBe(bBox!.width);
      expect(aBox!.height).toBe(bBox!.height);
    });
  });
});
