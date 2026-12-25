// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Slider state and keyboard control', () => {
  test('Arrow keys step the slider by 0.5 after clicking it', async ({ page }) => {
    let input: import('@playwright/test').Locator;

    await test.step("Navigate to /horizontal_slider and click the mouse at the center of the range input's bounding box.", async () => {
      await page.goto('/horizontal_slider');
      input = page.locator('.sliderContainer input[type=range]');
      const box = await input.boundingBox();
      if (!box) throw new Error('Range input has no bounding box');
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

      // expect: Input value is '2.5' and span#range text is '2.5'.
      await expect(input).toHaveValue('2.5');
      await expect(page.locator('span#range')).toHaveText('2.5');

      // expect: The range input is focused (document.activeElement is the input).
      await expect(input).toBeFocused();
    });

    await test.step('Press ArrowRight and then inspect the slider and readout after each press, four times in total.', async () => {
      for (const expected of ['3', '3.5', '4', '4.5']) {
        await page.keyboard.press('ArrowRight');
        // expect: Values and #range text are '3', '3.5', '4' and '4.5' after the respective presses.
        await expect(input).toHaveValue(expected);
        await expect(page.locator('span#range')).toHaveText(expected);
        // expect: The input remains focused throughout.
        await expect(input).toBeFocused();
      }
    });

    await test.step('Press ArrowLeft three times, inspecting after each press.', async () => {
      for (const expected of ['4', '3.5', '3']) {
        await page.keyboard.press('ArrowLeft');
        // expect: Values and #range text are '4', '3.5' and '3' after the respective presses.
        await expect(input).toHaveValue(expected);
        await expect(page.locator('span#range')).toHaveText(expected);
      }
    });
  });
});
