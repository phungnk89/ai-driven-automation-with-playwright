// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Real drag and drop interactions', () => {
  test('Drag column A onto column B swaps the letters', async ({ page }) => {
    await test.step("Navigate to /drag_and_drop and confirm the initial letters are column-a = 'A' and column-b = 'B'.", async () => {
      await page.goto('/drag_and_drop');

      // expect: Both tiles are visible with headers 'A' and 'B'.
      await expect(page.locator('#column-a')).toBeVisible();
      await expect(page.locator('#column-b')).toBeVisible();
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');
    });

    await test.step("Drag #column-a onto #column-b (page.locator('#column-a').dragTo(page.locator('#column-b'))).", async () => {
      await page.locator('#column-a').dragTo(page.locator('#column-b'));

      // expect: #column-a now displays 'B' and #column-b displays 'A' (the innerHTML headers were swapped).
      await expect(page.locator('#column-a header')).toHaveText('B');
      await expect(page.locator('#column-b header')).toHaveText('A');

      // expect: The page URL is still https://the-internet.herokuapp.com/drag_and_drop (no navigation).
      await expect(page).toHaveURL('/drag_and_drop');

      // expect: No element has the 'over' class after the drag ends and the dragged tile #column-a has inline opacity '1'.
      await expect(page.locator('.over')).toHaveCount(0);
      const opacity = await page
        .locator('#column-a')
        .evaluate((el) => (el as HTMLElement).style.opacity);
      expect(opacity).toBe('1');
    });
  });
});
