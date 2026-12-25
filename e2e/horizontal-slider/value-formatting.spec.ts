// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse interaction, events and value display', () => {
  test('Display formatting across the full range has no trailing zeros', async ({ page }) => {
    let input: import('@playwright/test').Locator;
    let readout: import('@playwright/test').Locator;

    await test.step('Navigate to /horizontal_slider, focus the range input and press ArrowRight ten times, recording input value and #rang...', async () => {
      await page.goto('/horizontal_slider');
      input = page.locator('.sliderContainer input[type=range]');
      readout = page.locator('span#range');
      await input.focus();

      const up = ['0.5', '1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5'];
      const observedUp: string[] = [];
      for (const expected of up) {
        await page.keyboard.press('ArrowRight');
        // expect: The successive values and #range texts are '0.5', '1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5'.
        await expect(input).toHaveValue(expected);
        await expect(readout).toHaveText(expected);
        // expect: #range innerHTML equals its innerText at each step (e.g. '1' rather than '1.0' and '0.5' rather than '.5').
        const snapshot = await readout.evaluate((el) => ({
          text: el.textContent,
          html: el.innerHTML,
        }));
        expect(snapshot.text).toBe(expected);
        expect(snapshot.html).toBe(snapshot.text);
        observedUp.push(expected);
      }
      expect(observedUp).toEqual(up);
    });

    await test.step('Press ArrowLeft ten times, recording input value and #range after each press.', async () => {
      const down = ['4.5', '4', '3.5', '3', '2.5', '2', '1.5', '1', '0.5', '0'];
      const observedDown: string[] = [];
      for (const expected of down) {
        await page.keyboard.press('ArrowLeft');
        // expect: The successive values and #range texts are '4.5', '4', '3.5', '3', '2.5', '2', '1.5', '1', '0.5', '0'.
        await expect(input).toHaveValue(expected);
        await expect(readout).toHaveText(expected);
        const snapshot = await readout.evaluate((el) => ({
          text: el.textContent,
          html: el.innerHTML,
        }));
        expect(snapshot.html).toBe(snapshot.text);
        observedDown.push(expected);
      }
      expect(observedDown).toEqual(down);
    });
  });
});
