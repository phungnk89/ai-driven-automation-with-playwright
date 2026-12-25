// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse interaction, events and value display', () => {
  test('Input and change events fire for keyboard and click interactions', async ({ page }) => {
    const input = page.locator('.sliderContainer input[type=range]');
    const readout = page.locator('span#range');
    const attachListeners = async () => {
      await page.evaluate(() => {
        const events: string[] = [];
        window.__sliderEvents = events;
        const el = document.querySelector('.sliderContainer input[type=range]')!;
        el.addEventListener('input', (e) =>
          events.push('input:' + (e.target as HTMLInputElement).value),
        );
        el.addEventListener('change', (e) =>
          events.push('change:' + (e.target as HTMLInputElement).value),
        );
      });
    };
    const readEvents = async () => await page.evaluate(() => [...(window.__sliderEvents ?? [])]);

    await test.step("Navigate to /horizontal_slider, attach input and change listeners that record each event with the input's value, focu...", async () => {
      await page.goto('/horizontal_slider');
      await attachListeners();
      await input.focus();
      await page.keyboard.press('ArrowRight');

      // expect: Recorded events are exactly ['input:0.5', 'change:0.5'].
      expect(await readEvents()).toEqual(['input:0.5', 'change:0.5']);

      // expect: Input value is '0.5' and #range text is '0.5'.
      await expect(input).toHaveValue('0.5');
      await expect(readout).toHaveText('0.5');
    });

    await test.step("With the same listeners still attached, click the mouse at 80% of the range input's bounding box width.", async () => {
      const box = await input.boundingBox();
      if (!box) throw new Error('Range input has no bounding box');
      await page.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2);

      // expect: Recorded events additionally contain ['input:4', 'change:4'] in that order.
      expect(await readEvents()).toEqual(['input:0.5', 'change:0.5', 'input:4', 'change:4']);

      // expect: Input value is '4' and #range text is '4'.
      await expect(input).toHaveValue('4');
      await expect(readout).toHaveText('4');
    });

    await test.step('From a fresh /horizontal_slider load, attach the same listeners, press the mouse at x = box.x + 1, drag in steps to 5...', async () => {
      await page.goto('/horizontal_slider');
      await attachListeners();
      const dragBox = await input.boundingBox();
      if (!dragBox) throw new Error('Range input has no bounding box');
      await page.mouse.move(dragBox.x + 1, dragBox.y + dragBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(dragBox.x + dragBox.width * 0.5, dragBox.y + dragBox.height / 2, {
        steps: 5,
      });

      // expect: While dragging, only input events are recorded (ending with 'input:2.5') and no change event has fired.
      const duringDrag = await readEvents();
      expect(duringDrag.length).toBeGreaterThan(0);
      expect(duringDrag.every((event) => event.startsWith('input:'))).toBe(true);
      expect(duringDrag[duringDrag.length - 1]).toBe('input:2.5');

      await page.mouse.up();

      // expect: On release a 'change:2.5' event is recorded and #range becomes '2.5'.
      const afterRelease = await readEvents();
      expect(afterRelease[afterRelease.length - 1]).toBe('change:2.5');
      expect(afterRelease.filter((event) => event.startsWith('change:'))).toEqual(['change:2.5']);
      await expect(readout).toHaveText('2.5');
    });
  });
});
