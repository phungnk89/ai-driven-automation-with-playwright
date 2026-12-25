// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Keyboard Text Entry on the Canvas', () => {
  test('Backspace edits the typed buffer and non-character keys are ignored', async ({ page }) => {
    let log: import('@playwright/test').Locator;

    await test.step("Navigate to https://the-internet.herokuapp.com/canvas, click the canvas, then press 'a', 'b', 'c', 'Backspace', 'Back...", async () => {
      await page.goto('/canvas');
      const canvas = page.locator('canvas#canvas');
      log = page.locator('#canvas-log');
      await canvas.click();

      await page.keyboard.press('a');
      await page.keyboard.press('b');
      await page.keyboard.press('c');
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Enter');

      // expect: #canvas-log text becomes 'Submitted: a' (c and b were removed, a remained).
      await expect(log).toHaveText('Submitted: a');
    });

    await test.step("Press 'Backspace' once (buffer already empty) and then 'Enter'.", async () => {
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Enter');

      // expect: #canvas-log trimmed text is 'Submitted:' with nothing after the colon (backspace on an empty buffer does nothing).
      const emptyBufferText = await log.evaluate((el) => el.textContent?.trim());
      expect(emptyBufferText).toBe('Submitted:');
    });

    await test.step("Press '5', '!', 'Space', 'Shift', 'ArrowLeft', then 'Enter'.", async () => {
      await page.keyboard.press('5');
      await page.keyboard.press('!');
      await page.keyboard.press('Space');
      await page.keyboard.press('Shift');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Enter');

      // expect: #canvas-log textContent is 'Submitted: 5! ' (digits, punctuation, and space are appended; Shift and ArrowLeft are ignored).
      await expect(log).toHaveText('Submitted: 5! ');

      // expect: The page did not scroll or perform any default action for the handled keys.
      const scrollY = await page.evaluate(() => window.scrollY);
      expect(scrollY).toBe(0);
    });
  });
});
