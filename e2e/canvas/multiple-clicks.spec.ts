// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Click Drawing Behavior', () => {
  test('Multiple clicks draw multiple dots and update the log each time', async ({ page }) => {
    let canvas: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/canvas and click the canvas at three different positions: default cent...', async () => {
      await page.goto('/canvas');
      canvas = page.locator('canvas#canvas');
      const log = page.locator('#canvas-log');

      await canvas.click();

      // expect: After the first click, #canvas-log reads 'Clicked at 251, 151'.
      await expect(log).toHaveText('Clicked at 251, 151');

      await canvas.click({ position: { x: 50, y: 50 } });

      // expect: After the second click, #canvas-log reads 'Clicked at 51, 51'.
      await expect(log).toHaveText('Clicked at 51, 51');

      await canvas.click({ position: { x: 400, y: 200 } });

      // expect: After the final click, #canvas-log reads 'Clicked at 401, 201'.
      await expect(log).toHaveText('Clicked at 401, 201');
    });

    await test.step('Read pixels at the three clicked surface positions.', async () => {
      // expect: Pixels at (251, 151), (51, 51), and (401, 201) are all red ([226, 35, 26, 255]), showing earlier dots are not erased by later clicks.
      const pixels = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        const points: Array<[number, number]> = [
          [251, 151],
          [51, 51],
          [401, 201],
        ];
        return points.map(([x, y]) => Array.from(ctx.getImageData(x, y, 1, 1).data));
      });
      expect(pixels[0]).toEqual([226, 35, 26, 255]);
      expect(pixels[1]).toEqual([226, 35, 26, 255]);
      expect(pixels[2]).toEqual([226, 35, 26, 255]);

      // expect: A pixel far from all three dots, such as (10, 50), remains transparent.
      const emptyPixel = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        return Array.from(ctx.getImageData(10, 50, 1, 1).data);
      });
      expect(emptyPixel).toEqual([0, 0, 0, 0]);
    });
  });
});
