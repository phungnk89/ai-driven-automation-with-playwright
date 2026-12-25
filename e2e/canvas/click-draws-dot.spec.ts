// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Click Drawing Behavior', () => {
  test('Clicking inside the canvas draws a red dot and logs coordinates', async ({ page }) => {
    let canvas: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/canvas, record canvas.toDataURL(), and click canvas#canvas at its cent...', async () => {
      await page.goto('/canvas');
      canvas = page.locator('canvas#canvas');
      const initialDataUrl = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());

      await canvas.click();

      // expect: #canvas-log text becomes 'Clicked at 251, 151' (the center of the 502x302 border box including the 1px border).
      await expect(page.locator('#canvas-log')).toHaveText('Clicked at 251, 151');

      // expect: The canvas data URL changed from its initial value.
      const dataUrlAfterClick = await canvas.evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL(),
      );
      expect(dataUrlAfterClick).not.toBe(initialDataUrl);

      // expect: The pixel at surface coordinate (251, 151) is red: RGBA [226, 35, 26, 255].
      const centerPixel = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        return Array.from(ctx.getImageData(251, 151, 1, 1).data);
      });
      expect(centerPixel).toEqual([226, 35, 26, 255]);
    });

    await test.step('Read pixels outside the dot area and check focus.', async () => {
      // expect: The pixel at surface coordinate (100, 100) is still transparent ([0, 0, 0, 0]).
      const awayPixel = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        return Array.from(ctx.getImageData(100, 100, 1, 1).data);
      });
      expect(awayPixel).toEqual([0, 0, 0, 0]);

      // expect: document.activeElement is the canvas (id 'canvas').
      const activeId = await page.evaluate(() => document.activeElement?.id);
      expect(activeId).toBe('canvas');
    });
  });
});
