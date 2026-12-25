// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const ANSWER_PATTERN = /strokeText\('Answer: \d+',90,112\)/;

async function countPaintedPixels(canvas: import('@playwright/test').Locator): Promise<number> {
  return canvas.evaluate((el) => {
    const ctx = (el as HTMLCanvasElement).getContext('2d')!;
    const { data } = ctx.getImageData(
      0,
      0,
      (el as HTMLCanvasElement).width,
      (el as HTMLCanvasElement).height,
    );
    let painted = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) painted += 1;
    }
    return painted;
  });
}

test.describe('Page Structure and Dynamically Generated Values', () => {
  test('Canvas renders a randomly generated Answer value', async ({ page }) => {
    let canvas: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and inspect canvas#canvas and the inline script that d...', async () => {
      await page.goto('/challenging_dom');
      canvas = page.locator('canvas#canvas');

      // expect: The canvas has width attribute 599 and height attribute 200, a 1px dotted border, and a bounding box of 601x202.
      await expect(canvas).toHaveAttribute('width', '599');
      await expect(canvas).toHaveAttribute('height', '200');
      const borderStyle = await canvas.evaluate((el) => {
        const computed = getComputedStyle(el);
        return {
          width: computed.borderTopWidth,
          style: computed.borderTopStyle,
        };
      });
      expect(borderStyle.width).toBe('1px');
      expect(borderStyle.style).toBe('dotted');
      const box = await canvas.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.round(box!.width)).toBe(601);
      expect(Math.round(box!.height)).toBe(202);

      // expect: The inline script contains a call matching strokeText('Answer: <digits>',90,112) with a numeric answer and sets font '60px Arial'.
      const scriptText = await page.locator('#content script').last().textContent();
      expect(scriptText).toMatch(ANSWER_PATTERN);
      expect(scriptText).toMatch(/font\s*=\s*'60px Arial'/);

      // expect: canvas.getContext('2d').getImageData over the full 599x200 surface contains more than 0 pixels with alpha greater than 0.
      expect(await countPaintedPixels(canvas)).toBeGreaterThan(0);
    });

    await test.step('Reload the page and inspect the canvas script again.', async () => {
      await page.reload();

      // expect: The script again contains a strokeText('Answer: <digits>',90,112) call with a numeric answer in the same format.
      const scriptTextAfterReload = await page.locator('#content script').last().textContent();
      expect(scriptTextAfterReload).toMatch(ANSWER_PATTERN);

      // expect: The canvas pixels are painted again (alpha > 0 pixels exist).
      expect(await countPaintedPixels(canvas)).toBeGreaterThan(0);
    });
  });
});
