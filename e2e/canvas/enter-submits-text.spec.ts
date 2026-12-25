// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Keyboard Text Entry on the Canvas', () => {
  test('Enter submits typed text and resets the buffer for the next entry', async ({ page }) => {
    let log: import('@playwright/test').Locator;

    await test.step("Navigate to https://the-internet.herokuapp.com/canvas, click the canvas, record canvas.toDataURL(), press 'H', 'i', t...", async () => {
      await page.goto('/canvas');
      const canvas = page.locator('canvas#canvas');
      log = page.locator('#canvas-log');
      await canvas.click();
      const dataUrlAfterClick = await canvas.evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL(),
      );

      await page.keyboard.press('H');
      await page.keyboard.press('i');
      await page.keyboard.press('Enter');

      // expect: #canvas-log text becomes 'Submitted: Hi'.
      await expect(log).toHaveText('Submitted: Hi');

      // expect: After Enter the canvas data URL equals the data URL recorded right after the click, showing the typed text row was replaced by the cursor only.
      const dataUrlAfterEnter = await canvas.evaluate((el) =>
        (el as HTMLCanvasElement).toDataURL(),
      );
      expect(dataUrlAfterEnter).toBe(dataUrlAfterClick);
    });

    await test.step("Press 'B' and 'Enter', then press 'Enter' again with no typing.", async () => {
      await page.keyboard.press('B');
      await page.keyboard.press('Enter');

      // expect: After 'B' + Enter, #canvas-log reads 'Submitted: B' (previous text did not carry over).
      await expect(log).toHaveText('Submitted: B');

      await page.keyboard.press('Enter');

      // expect: After the final bare Enter, #canvas-log textContent (trimmed) is 'Submitted:' with no character after the colon (the buffer was reset to empty).
      const finalText = await log.evaluate((el) => el.textContent?.trim());
      expect(finalText).toBe('Submitted:');
    });
  });
});
