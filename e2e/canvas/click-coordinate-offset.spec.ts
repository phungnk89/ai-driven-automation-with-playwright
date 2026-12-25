// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Click Drawing Behavior', () => {
  test('Clicked coordinates include the 1px border offset at the padding-box corners', async ({
    page,
  }) => {
    let canvas: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/canvas and click canvas#canvas with Playwright position { x: 0, y: 0 }.', async () => {
      await page.goto('/canvas');
      canvas = page.locator('canvas#canvas');

      await canvas.click({ position: { x: 0, y: 0 } });

      // expect: #canvas-log text becomes 'Clicked at 1, 1', because click coordinates are measured from the outer border-box in the page script and the 1px border shifts a padding-box click by 1.
      await expect(page.locator('#canvas-log')).toHaveText('Clicked at 1, 1');

      // expect: The pixel at (1, 1) is red ([226, 35, 26, 255]).
      const topLeftPixel = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        return Array.from(ctx.getImageData(1, 1, 1, 1).data);
      });
      expect(topLeftPixel).toEqual([226, 35, 26, 255]);
    });

    await test.step('Click canvas#canvas with position { x: 499, y: 299 } (bottom-right of the 500x300 padding box).', async () => {
      await canvas.click({ position: { x: 499, y: 299 } });

      // expect: #canvas-log text becomes 'Clicked at 500, 300'.
      await expect(page.locator('#canvas-log')).toHaveText('Clicked at 500, 300');

      // expect: The pixel at (499, 299) is red ([226, 35, 26, 255]).
      const bottomRightPixel = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        return Array.from(ctx.getImageData(499, 299, 1, 1).data);
      });
      expect(bottomRightPixel).toEqual([226, 35, 26, 255]);
    });
  });
});
