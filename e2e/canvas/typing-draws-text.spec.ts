// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Keyboard Text Entry on the Canvas', () => {
  test('Typing after a click draws text on the canvas without changing the log', async ({
    page,
  }) => {
    let canvas: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/canvas, click the canvas at its center, record canvas.toDataURL(), the...', async () => {
      await page.goto('/canvas');
      canvas = page.locator('canvas#canvas');
      await canvas.click();
      const dataUrlAfterClick = await canvas.evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL(),
      );

      await page.keyboard.press('H');
      await page.keyboard.press('i');

      // expect: #canvas-log still reads 'Clicked at 251, 151' (typing alone does not update the status text).
      await expect(page.locator('#canvas-log')).toHaveText('Clicked at 251, 151');

      // expect: The canvas data URL changed after typing, showing pixels were painted in the text row.
      const dataUrlAfterTyping = await canvas.evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL(),
      );
      expect(dataUrlAfterTyping).not.toBe(dataUrlAfterClick);

      // expect: The typed text 'Hi' does not appear anywhere in the page DOM text (page body text does not contain 'Hi' and no input/textarea holds it).
      const bodyText = await page.locator('body').innerText();
      expect(bodyText).not.toContain('Hi');
      await expect(page.locator('input, textarea')).toHaveCount(0);
    });

    await test.step('Click the canvas at position { x: 50, y: 50 } after typing.', async () => {
      await canvas.click({ position: { x: 50, y: 50 } });

      // expect: #canvas-log updates to 'Clicked at 51, 51'.
      await expect(page.locator('#canvas-log')).toHaveText('Clicked at 51, 51');

      // expect: A red dot is drawn at (51, 51) while the previously typed text row remains on the canvas (no Enter was pressed).
      const state = await canvas.evaluate((el) => {
        const ctx = (el as HTMLCanvasElement).getContext('2d')!;
        const dot = Array.from(ctx.getImageData(51, 51, 1, 1).data);
        const textRow = ctx.getImageData(8, 260, 60, 35).data;
        let blackPixels = 0;
        for (let i = 0; i < textRow.length; i += 4) {
          if (
            textRow[i + 3] === 255 &&
            textRow[i] === 0 &&
            textRow[i + 1] === 0 &&
            textRow[i + 2] === 0
          ) {
            blackPixels += 1;
          }
        }
        return { dot, blackPixels };
      });
      expect(state.dot).toEqual([226, 35, 26, 255]);
      expect(state.blackPixels).toBeGreaterThan(0);
    });
  });
});
