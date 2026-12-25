// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Slider state and keyboard control', () => {
  test('Home, End and boundary clamping at 0 and 5', async ({ page }) => {
    // 1. Navigate to /horizontal_slider, click the center of the range input and confirm the value is '2.5'.
    await page.goto('/horizontal_slider');
    const input = page.locator('.sliderContainer input[type=range]');
    const readout = page.locator('span#range');
    const box = await input.boundingBox();
    if (!box) throw new Error('Range input has no bounding box');
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

    // expect: Input value is '2.5' and #range text is '2.5'.
    await expect(input).toHaveValue('2.5');
    await expect(readout).toHaveText('2.5');

    // 2. Press Home.
    await page.keyboard.press('Home');
    // expect: Input value is '0' and #range text is '0'.
    await expect(input).toHaveValue('0');
    await expect(readout).toHaveText('0');

    // 3. Press End.
    await page.keyboard.press('End');
    // expect: Input value is '5' and #range text is '5'.
    await expect(input).toHaveValue('5');
    await expect(readout).toHaveText('5');

    // 4. Press ArrowRight while at the maximum.
    await page.keyboard.press('ArrowRight');
    // expect: Input value remains '5' and #range text remains '5'.
    await expect(input).toHaveValue('5');
    await expect(readout).toHaveText('5');

    // 5. Press Home, then press ArrowLeft while at the minimum.
    await page.keyboard.press('Home');
    // expect: After Home the value and #range are '0'.
    await expect(input).toHaveValue('0');
    await expect(readout).toHaveText('0');
    await page.keyboard.press('ArrowLeft');
    // expect: After ArrowLeft the value remains '0' and #range remains '0'.
    await expect(input).toHaveValue('0');
    await expect(readout).toHaveText('0');
    // expect: The slider stays focused throughout.
    await expect(input).toBeFocused();
  });
});
