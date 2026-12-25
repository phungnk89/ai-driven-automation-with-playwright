// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial State and Keyboard Focus', () => {
  test('Canvas dimensions, attributes, and initial drawing', async ({ page }) => {
    let canvas: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/canvas and inspect canvas#canvas.', async () => {
      await page.goto('/canvas');
      canvas = page.locator('canvas#canvas');
      await expect(canvas).toBeVisible();

      // expect: The canvas has width attribute 500 and height attribute 300.
      await expect(canvas).toHaveAttribute('width', '500');
      await expect(canvas).toHaveAttribute('height', '300');

      // expect: The canvas has tabindex '0' and computed cursor 'crosshair' with a 1px solid border.
      await expect(canvas).toHaveAttribute('tabindex', '0');
      const styles = await canvas.evaluate((el) => {
        const computed = getComputedStyle(el);
        return {
          cursor: computed.cursor,
          borderTopWidth: computed.borderTopWidth,
          borderTopStyle: computed.borderTopStyle,
        };
      });
      expect(styles.cursor).toBe('crosshair');
      expect(styles.borderTopWidth).toBe('1px');
      expect(styles.borderTopStyle).toBe('solid');

      // expect: The canvas bounding box is 502 wide and 302 high (1px border adds to the 500x300 surface).
      const box = await canvas.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.round(box!.width)).toBe(502);
      expect(Math.round(box!.height)).toBe(302);

      // expect: canvas.getContext('2d') returns a non-null 2d context.
      const hasContext = await canvas.evaluate(
        (el) => (el as HTMLCanvasElement).getContext('2d') !== null,
      );
      expect(hasContext).toBe(true);
    });

    await test.step('Read canvas pixels immediately after load.', async () => {
      // expect: The pixel at (250, 150) is fully transparent ([0, 0, 0, 0]), so no dot has been drawn.
      const centerPixel = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        return Array.from(ctx.getImageData(250, 150, 1, 1).data);
      });
      expect(centerPixel).toEqual([0, 0, 0, 0]);

      // expect: Opaque black pixels exist in the cursor area near x=10..14, y=268..288, showing the initial '|' cursor was painted.
      const hasCursorPixels = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        const data = ctx.getImageData(8, 260, 12, 35).data;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] === 255 && data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 0) {
            return true;
          }
        }
        return false;
      });
      expect(hasCursorPixels).toBe(true);
    });
  });
});
