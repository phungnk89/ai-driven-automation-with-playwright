// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse interaction, events and value display', () => {
  test('Dragging updates the value during the drag and the readout on release', async ({
    page,
  }) => {
    // 1. Navigate to /horizontal_slider and get the range input's bounding box.
    await page.goto('/horizontal_slider');
    const input = page.locator('.sliderContainer input[type=range]');
    const readout = page.locator('span#range');
    const box = await input.boundingBox();
    if (!box) throw new Error('Range input has no bounding box');

    // expect: Input value is '0' and #range text is '0'.
    await expect(input).toHaveValue('0');
    await expect(readout).toHaveText('0');

    // 2. Move the mouse to x = box.x + 1 (center vertically), press mouse down, and move in steps to x = box.x + box.width * 0.5 with the button held.
    await page.mouse.move(box.x + 1, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2, { steps: 5 });

    // expect: Input value is '2.5'.
    await expect(input).toHaveValue('2.5');

    // expect: #range still shows '0' while the mouse button is held (showValue only runs on change).
    await expect(readout).toHaveText('0');

    // 3. Continue holding the button and move to x = box.x + box.width * 0.9.
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2, { steps: 5 });

    // expect: Input value is '5'.
    await expect(input).toHaveValue('5');

    // expect: #range still shows '0' before release.
    await expect(readout).toHaveText('0');

    // 4. Release the mouse button.
    await page.mouse.up();

    // expect: #range text becomes '5', matching the input value.
    await expect(readout).toHaveText('5');
    await expect(input).toHaveValue('5');
  });
});
