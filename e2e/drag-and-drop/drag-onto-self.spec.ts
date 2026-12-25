// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Real drag and drop interactions', () => {
  test('Dropping a column onto itself does nothing', async ({ page }) => {
    await test.step('Navigate to /drag_and_drop and drag #column-a onto #column-a (dragTo with the same source and target).', async () => {
      await page.goto('/drag_and_drop');
      await page.locator('#column-a').dragTo(page.locator('#column-a'));

      // expect: #column-a still displays 'A' and #column-b still displays 'B'.
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');

      // expect: No navigation occurs.
      await expect(page).toHaveURL('/drag_and_drop');
    });

    await test.step('Drag #column-b onto #column-b.', async () => {
      await page.locator('#column-b').dragTo(page.locator('#column-b'));

      // expect: The letters remain column-a = 'A' and column-b = 'B'.
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');

      // expect: No 'over' class remains and the dragged tile's opacity is restored to '1'.
      // (A same-element dragTo does not start an HTML5 drag in Chromium, so inline opacity stays unset and the tile remains undimmed.)
      await expect(page.locator('.over')).toHaveCount(0);
      const opacity = await page
        .locator('#column-b')
        .evaluate((el) => (el as HTMLElement).style.opacity);
      expect(['', '1']).toContain(opacity);
    });
  });
});
