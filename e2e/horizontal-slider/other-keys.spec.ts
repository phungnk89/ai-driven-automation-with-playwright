// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Slider state and keyboard control', () => {
  test('PageUp, PageDown, ArrowUp and ArrowDown keys', async ({ page }) => {
    let input: import('@playwright/test').Locator;
    let readout: import('@playwright/test').Locator;

    await test.step('Navigate to /horizontal_slider and click at the left edge of the range input (fraction 0 of its bounding box) so the...', async () => {
      await page.goto('/horizontal_slider');
      input = page.locator('.sliderContainer input[type=range]');
      readout = page.locator('span#range');
      const box = await input.boundingBox();
      if (!box) throw new Error('Range input has no bounding box');
      await page.mouse.click(box.x, box.y + box.height / 2);

      // expect: Input value is '0', #range text is '0' and the input is focused.
      await expect(input).toHaveValue('0');
      await expect(readout).toHaveText('0');
      await expect(input).toBeFocused();
    });

    await test.step('Press PageUp.', async () => {
      await page.keyboard.press('PageUp');
      // expect: Input value is '0.5' and #range text is '0.5'.
      await expect(input).toHaveValue('0.5');
      await expect(readout).toHaveText('0.5');
    });

    await test.step('Press PageDown.', async () => {
      await page.keyboard.press('PageDown');
      // expect: Input value is '0' and #range text is '0'.
      await expect(input).toHaveValue('0');
      await expect(readout).toHaveText('0');
    });

    await test.step('Press ArrowUp.', async () => {
      await page.keyboard.press('ArrowUp');
      // expect: Input value is '0.5' and #range text is '0.5'.
      await expect(input).toHaveValue('0.5');
      await expect(readout).toHaveText('0.5');
    });

    await test.step('Press ArrowDown.', async () => {
      await page.keyboard.press('ArrowDown');
      // expect: Input value is '0' and #range text is '0'.
      await expect(input).toHaveValue('0');
      await expect(readout).toHaveText('0');
    });
  });
});
