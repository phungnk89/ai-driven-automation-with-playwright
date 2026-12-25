// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial State and Keyboard Focus', () => {
  test('Keyboard input is ignored until the canvas is focused by a click', async ({ page }) => {
    let canvas: import('@playwright/test').Locator;
    let initialDataUrl: string;

    await test.step('Navigate to https://the-internet.herokuapp.com/canvas and record the initial canvas.toDataURL() and document.activeEl...', async () => {
      await page.goto('/canvas');
      canvas = page.locator('canvas#canvas');
      initialDataUrl = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());

      // expect: document.activeElement is BODY, not the canvas.
      const initialActive = await page.evaluate(() => document.activeElement?.tagName);
      expect(initialActive).toBe('BODY');

      // expect: The status paragraph #canvas-log reads 'Nothing yet'.
      await expect(page.locator('#canvas-log')).toHaveText('Nothing yet');
    });

    await test.step("Press 'X' and then 'Enter' on the keyboard without clicking the canvas.", async () => {
      await page.keyboard.press('X');
      await page.keyboard.press('Enter');

      // expect: #canvas-log still reads 'Nothing yet' (no 'Submitted:' message).
      await expect(page.locator('#canvas-log')).toHaveText('Nothing yet');

      // expect: The canvas data URL is unchanged from the initial value.
      const dataUrlAfterTyping = await canvas.evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL(),
      );
      expect(dataUrlAfterTyping).toBe(initialDataUrl);
    });

    await test.step("Click the canvas, check document.activeElement, then press 'A' and 'Enter'.", async () => {
      await canvas.click();

      // expect: After the click, document.activeElement is canvas#canvas (id 'canvas').
      const activeId = await page.evaluate(() => document.activeElement?.id);
      expect(activeId).toBe('canvas');

      await page.keyboard.press('A');
      await page.keyboard.press('Enter');

      // expect: After pressing 'A' and 'Enter', #canvas-log reads 'Submitted: A'.
      await expect(page.locator('#canvas-log')).toHaveText('Submitted: A');
    });
  });
});
