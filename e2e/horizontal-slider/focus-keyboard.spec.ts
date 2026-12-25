// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Slider state and keyboard control', () => {
  test('Programmatic focus enables keyboard control without changing the initial value', async ({
    page,
  }) => {
    let input: import('@playwright/test').Locator;

    await test.step('Navigate to /horizontal_slider and focus the range input directly (locator.focus()) without clicking or dragging.', async () => {
      await page.goto('/horizontal_slider');
      input = page.locator('.sliderContainer input[type=range]');
      await input.focus();

      // expect: Input value is still '0' and #range text is '0'.
      await expect(input).toHaveValue('0');
      await expect(page.locator('span#range')).toHaveText('0');

      // expect: The range input is the active element.
      await expect(input).toBeFocused();
    });

    await test.step('Press ArrowRight.', async () => {
      await page.keyboard.press('ArrowRight');
      // expect: Input value is '0.5' and #range text is '0.5'.
      await expect(input).toHaveValue('0.5');
      await expect(page.locator('span#range')).toHaveText('0.5');
      // expect: The input remains focused.
      await expect(input).toBeFocused();
    });
  });
});
