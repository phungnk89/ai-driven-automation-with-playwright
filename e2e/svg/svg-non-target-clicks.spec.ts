// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Clicking axis labels and blank SVG areas changes nothing', async ({ page }) => {
    let apples: import('@playwright/test').Locator;
    let bananas: import('@playwright/test').Locator;
    let cherries: import('@playwright/test').Locator;
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/svg and click #bar-apples.', async () => {
      await page.goto('/svg');
      apples = page.locator('#bar-apples');
      bananas = page.locator('#bar-bananas');
      cherries = page.locator('#bar-cherries');
      result = page.locator('#result');

      await apples.click();

      // expect: #result reads 'Selected Apples: 120' and #bar-apples fill is '#f55524'.
      await expect(result).toHaveText('Selected Apples: 120');
      await expect(apples).toHaveAttribute('fill', '#f55524');
    });

    await test.step("Click the #chart text element with text 'Apples' (axis label).", async () => {
      await page.locator('#chart text', { hasText: 'Apples' }).click();

      // expect: #result still reads 'Selected Apples: 120'.
      await expect(result).toHaveText('Selected Apples: 120');

      // expect: #bar-apples fill stays '#f55524' and the other bars stay '#334bc3'.
      await expect(apples).toHaveAttribute('fill', '#f55524');
      await expect(bananas).toHaveAttribute('fill', '#334bc3');
      await expect(cherries).toHaveAttribute('fill', '#334bc3');
    });

    await test.step('Click a blank point inside the SVG near its top-left corner (5px, 5px offset via mouse click using #chart bounding box).', async () => {
      const box = await page.locator('#chart').boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.click(box!.x + 5, box!.y + 5);

      // expect: #result still reads 'Selected Apples: 120'.
      await expect(result).toHaveText('Selected Apples: 120');

      // expect: All bar fills are unchanged.
      await expect(apples).toHaveAttribute('fill', '#f55524');
      await expect(bananas).toHaveAttribute('fill', '#334bc3');
      await expect(cherries).toHaveAttribute('fill', '#334bc3');
    });
  });
});
