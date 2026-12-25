// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Slider state and keyboard control', () => {
  test('PageUp, PageDown, ArrowUp and ArrowDown keys', async ({ page }) => {
    // 1. Navigate to /horizontal_slider and click at the left edge of the range input (fraction 0 of its bounding box) so the value stays '0' and the input is focused.
    await page.goto('/horizontal_slider');
    const input = page.locator('.sliderContainer input[type=range]');
    const readout = page.locator('span#range');
    const box = await input.boundingBox();
    if (!box) throw new Error('Range input has no bounding box');
    await page.mouse.click(box.x, box.y + box.height / 2);

    // expect: Input value is '0', #range text is '0' and the input is focused.
    await expect(input).toHaveValue('0');
    await expect(readout).toHaveText('0');
    await expect(input).toBeFocused();

    // 2. Press PageUp.
    await page.keyboard.press('PageUp');
    // expect: Input value is '0.5' and #range text is '0.5'.
    await expect(input).toHaveValue('0.5');
    await expect(readout).toHaveText('0.5');

    // 3. Press PageDown.
    await page.keyboard.press('PageDown');
    // expect: Input value is '0' and #range text is '0'.
    await expect(input).toHaveValue('0');
    await expect(readout).toHaveText('0');

    // 4. Press ArrowUp.
    await page.keyboard.press('ArrowUp');
    // expect: Input value is '0.5' and #range text is '0.5'.
    await expect(input).toHaveValue('0.5');
    await expect(readout).toHaveText('0.5');

    // 5. Press ArrowDown.
    await page.keyboard.press('ArrowDown');
    // expect: Input value is '0' and #range text is '0'.
    await expect(input).toHaveValue('0');
    await expect(readout).toHaveText('0');
  });
});
