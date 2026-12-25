// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse interaction, events and value display', () => {
  test('Reloading resets the slider and readout', async ({ page }) => {
    let input: import('@playwright/test').Locator;
    let readout: import('@playwright/test').Locator;

    await test.step('Navigate to /horizontal_slider and click the center of the range input.', async () => {
      await page.goto('/horizontal_slider');
      input = page.locator('.sliderContainer input[type=range]');
      readout = page.locator('span#range');
      const box = await input.boundingBox();
      if (!box) throw new Error('Range input has no bounding box');
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

      // expect: Input value is '2.5' and #range text is '2.5'.
      await expect(input).toHaveValue('2.5');
      await expect(readout).toHaveText('2.5');
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();

      // expect: Input value is reset to '0'.
      await expect(input).toHaveValue('0');

      // expect: #range text is reset to '0'.
      await expect(readout).toHaveText('0');

      // expect: Heading 'Horizontal Slider' and the range input are visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Horizontal Slider' }),
      ).toBeVisible();
      await expect(input).toBeVisible();
    });
  });
});
