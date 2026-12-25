// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From arrow-keys.spec.ts
test.describe('arrow-keys', () => {
  test.describe('Slider state and keyboard control', () => {
    test('@regression Arrow keys step the slider by 0.5 after clicking it', async ({ page }) => {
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
});

// From boundaries.spec.ts
test.describe('boundaries', () => {
  test.describe('Slider state and keyboard control', () => {
    test('@regression Home, End and boundary clamping at 0 and 5', async ({ page }) => {
      let input: import('@playwright/test').Locator;
      let readout: import('@playwright/test').Locator;

      await test.step("Navigate to /horizontal_slider, click the center of the range input and confirm the value is '2.5'.", async () => {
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

      await test.step('Press Home.', async () => {
        await page.keyboard.press('Home');
        // expect: Input value is '0' and #range text is '0'.
        await expect(input).toHaveValue('0');
        await expect(readout).toHaveText('0');
      });

      await test.step('Press End.', async () => {
        await page.keyboard.press('End');
        // expect: Input value is '5' and #range text is '5'.
        await expect(input).toHaveValue('5');
        await expect(readout).toHaveText('5');
      });

      await test.step('Press ArrowRight while at the maximum.', async () => {
        await page.keyboard.press('ArrowRight');
        // expect: Input value remains '5' and #range text remains '5'.
        await expect(input).toHaveValue('5');
        await expect(readout).toHaveText('5');
      });

      await test.step('Press Home, then press ArrowLeft while at the minimum.', async () => {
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
  });
});

// From click-positions.spec.ts
test.describe('click-positions', () => {
  test.describe('Mouse interaction, events and value display', () => {
    test('@regression Mouse clicks at different positions map to expected values', async ({
      page,
    }) => {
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
});

// From drag.spec.ts
test.describe('drag', () => {
  test.describe('Mouse interaction, events and value display', () => {
    test('@regression Dragging updates the value during the drag and the readout on release', async ({
      page,
    }) => {
      let input: import('@playwright/test').Locator;
      let readout: import('@playwright/test').Locator;
      let box: { x: number; y: number; width: number; height: number };

      await test.step("Navigate to /horizontal_slider and get the range input's bounding box.", async () => {
        await page.goto('/horizontal_slider');
        input = page.locator('.sliderContainer input[type=range]');
        readout = page.locator('span#range');
        box = (await input.boundingBox())!;
        if (!box) throw new Error('Range input has no bounding box');

        // expect: Input value is '0' and #range text is '0'.
        await expect(input).toHaveValue('0');
        await expect(readout).toHaveText('0');
      });

      await test.step('Move the mouse to x = box.x + 1 (center vertically), press mouse down, and move in steps to x = box.x + box.width * 0...', async () => {
        await page.mouse.move(box.x + 1, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2, { steps: 5 });

        // expect: Input value is '2.5'.
        await expect(input).toHaveValue('2.5');

        // expect: #range still shows '0' while the mouse button is held (showValue only runs on change).
        await expect(readout).toHaveText('0');
      });

      await test.step('Continue holding the button and move to x = box.x + box.width * 0.9.', async () => {
        await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2, { steps: 5 });

        // expect: Input value is '5'.
        await expect(input).toHaveValue('5');

        // expect: #range still shows '0' before release.
        await expect(readout).toHaveText('0');
      });

      await test.step('Release the mouse button.', async () => {
        await page.mouse.up();

        // expect: #range text becomes '5', matching the input value.
        await expect(readout).toHaveText('5');
        await expect(input).toHaveValue('5');
      });
    });
  });
});

// From events.spec.ts
test.describe('events', () => {
  test.describe('Mouse interaction, events and value display', () => {
    test('@regression Input and change events fire for keyboard and click interactions', async ({
      page,
    }) => {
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
});

// From focus-keyboard.spec.ts
test.describe('focus-keyboard', () => {
  test.describe('Slider state and keyboard control', () => {
    test('@regression Programmatic focus enables keyboard control without changing the initial value', async ({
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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Slider state and keyboard control', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/horizontal_slider.', async () => {
        await page.goto('/horizontal_slider');

        // expect: Page title is 'The Internet' and URL ends with /horizontal_slider.
        await expect(page).toHaveTitle('The Internet');
        await expect(page).toHaveURL(/\/horizontal_slider$/);

        // expect: Heading level 3 'Horizontal Slider' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Horizontal Slider' }),
        ).toBeVisible();

        // expect: Heading level 4 'Set the focus on the slider (by clicking on it) and use the arrow keys to move it right and left. Or click and drag the slider with your mouse. It will indicate the value of the slider to the right.' is visible.
        await expect(
          page.getByRole('heading', {
            level: 4,
            name: 'Set the focus on the slider (by clicking on it) and use the arrow keys to move it right and left. Or click and drag the slider with your mouse. It will indicate the value of the slider to the right.',
          }),
        ).toBeVisible();
      });

      await test.step('Inspect the range input inside .sliderContainer.', async () => {
        const input = page.locator('.sliderContainer input[type=range]');
        // expect: Exactly one input[type=range] exists and is visible, enabled and has tabIndex 0.
        await expect(input).toHaveCount(1);
        await expect(input).toBeVisible();
        await expect(input).toBeEnabled();
        await expect(input).toHaveJSProperty('tabIndex', 0);

        // expect: The input has min '0.0', max '5.0', step '0.5' and value '0'.
        await expect(input).toHaveAttribute('min', '0.0');
        await expect(input).toHaveAttribute('max', '5.0');
        await expect(input).toHaveAttribute('step', '0.5');
        await expect(input).toHaveValue('0');

        // expect: The input has no id, no name, no class and no aria-label attribute.
        const attrs = await input.evaluate((el) => ({
          id: el.getAttribute('id'),
          name: el.getAttribute('name'),
          className: el.getAttribute('class'),
          ariaLabel: el.getAttribute('aria-label'),
        }));
        expect(attrs).toEqual({ id: null, name: null, className: null, ariaLabel: null });

        // expect: span#range has text and innerHTML '0'.
        const readout = page.locator('span#range');
        await expect(readout).toHaveText('0');
        await expect(readout).toHaveJSProperty('innerHTML', '0');

        // expect: #flash-messages is empty and the Skip to content, home, 'Elemental Selenium' and 'Sauce Labs' links are present.
        await expect(page.locator('#flash-messages')).toHaveText('');
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeAttached();
        await expect(page.locator('a[aria-label="The Internet: home"]')).toBeAttached();
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From other-keys.spec.ts
test.describe('other-keys', () => {
  test.describe('Slider state and keyboard control', () => {
    test('@regression PageUp, PageDown, ArrowUp and ArrowDown keys', async ({ page }) => {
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
});

// From reload-reset.spec.ts
test.describe('reload-reset', () => {
  test.describe('Mouse interaction, events and value display', () => {
    test('@regression Reloading resets the slider and readout', async ({ page }) => {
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
});

// From value-formatting.spec.ts
test.describe('value-formatting', () => {
  test.describe('Mouse interaction, events and value display', () => {
    test('@regression Display formatting across the full range has no trailing zeros', async ({
      page,
    }) => {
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
});
