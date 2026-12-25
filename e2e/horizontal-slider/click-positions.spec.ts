// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse interaction, events and value display', () => {
  test('Mouse clicks at different positions map to expected values', async ({ page }) => {
    const input = page.locator('.sliderContainer input[type=range]');
    const readout = page.locator('span#range');

    await test.step('For each fraction in [0, 0.1, 0.25, 0.5, 0.75, 0.9], start from a fresh navigation to /horizontal_slider, get the ran...', async () => {
      const expectations: Array<[number, string]> = [
        [0, '0'],
        [0.1, '0'],
        [0.25, '1'],
        [0.5, '2.5'],
        [0.75, '4'],
        [0.9, '5'],
      ];
      for (const [fraction, expected] of expectations) {
        await page.goto('/horizontal_slider');
        const box = await input.boundingBox();
        if (!box) throw new Error('Range input has no bounding box');
        await page.mouse.click(box.x + box.width * fraction, box.y + box.height / 2);
        // expect: At each fraction the value and #range match the expected value and the input is focused.
        await expect(input, `fraction ${fraction} value`).toHaveValue(expected);
        await expect(readout, `fraction ${fraction} readout`).toHaveText(expected);
        await expect(input, `fraction ${fraction} focus`).toBeFocused();
      }
    });

    await test.step('From a fresh /horizontal_slider load, click exactly at x = box.x + box.width (the right edge), y = center of the box.', async () => {
      await page.goto('/horizontal_slider');
      const box = await input.boundingBox();
      if (!box) throw new Error('Range input has no bounding box');
      await page.mouse.click(box.x + box.width, box.y + box.height / 2);

      // expect: The click lands outside the input: the input is not focused and the value and #range remain '0'.
      await expect(input).not.toBeFocused();
      await expect(input).toHaveValue('0');
      await expect(readout).toHaveText('0');
    });
  });
});
