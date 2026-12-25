// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From click-already-selected-color.spec.ts
test.describe('click-already-selected-color', () => {
  test.describe('Initial state and pointer selection', () => {
    test('@regression Clicking an already-selected color leaves it selected', async ({ page }) => {
      let result: import('@playwright/test').Locator;
      let form: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');
        form = page.locator('form#radio-buttons');

        // expect: #blue is checked and #result is Color: blue, Sport: none.
        await expect(page.locator('#blue')).toBeChecked();
        await expect(result).toHaveText('Color: blue, Sport: none');
      });

      await test.step('Click the already-checked #blue input.', async () => {
        await page.locator('#blue').click();

        // expect: #blue remains checked (a radio cannot be toggled off by clicking it again).
        await expect(page.locator('#blue')).toBeChecked();

        // expect: #result remains Color: blue, Sport: none.
        await expect(result).toHaveText('Color: blue, Sport: none');

        // expect: Exactly one color radio is checked.
        await expect(form.locator('input[name="color"]:checked')).toHaveCount(1);
      });

      await test.step('Click #green twice.', async () => {
        await page.locator('#green').click();
        await page.locator('#green').click();

        // expect: #green remains checked, #blue is unchecked.
        await expect(page.locator('#green')).toBeChecked();
        await expect(page.locator('#blue')).not.toBeChecked();

        // expect: #result remains Color: green, Sport: none.
        await expect(result).toHaveText('Color: green, Sport: none');
      });
    });
  });
});

// From combined-selection-and-reload.spec.ts
test.describe('combined-selection-and-reload', () => {
  test.describe('Combined state, keyboard navigation and reset', () => {
    test('@regression Selections in both groups combine and reload restores defaults', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;
      let form: import('@playwright/test').Locator;
      let green: import('@playwright/test').Locator;
      let red: import('@playwright/test').Locator;
      let blue: import('@playwright/test').Locator;
      let football: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');
        form = page.locator('form#radio-buttons');
        green = page.locator('#green');
        red = page.locator('#red');
        blue = page.locator('#blue');
        football = page.locator('input[name="sport"][value="football"]');

        // expect: #result is Color: blue, Sport: none.
        await expect(result).toHaveText('Color: blue, Sport: none');
      });

      await test.step('Click #green, then click the Football input.', async () => {
        await green.click();
        await football.click();

        // expect: #result becomes Color: green, Sport: football.
        await expect(result).toHaveText('Color: green, Sport: football');

        // expect: Exactly two radios are checked overall: Green and Football.
        await expect(form.locator('input[type="radio"]:checked')).toHaveCount(2);
        await expect(green).toBeChecked();
        await expect(football).toBeChecked();
      });

      await test.step('Click #red.', async () => {
        await red.click();

        // expect: #result becomes Color: red, Sport: football (the sport selection is preserved).
        await expect(result).toHaveText('Color: red, Sport: football');

        // expect: Red and Football are checked; Green is unchecked; exactly two radios overall are checked.
        await expect(red).toBeChecked();
        await expect(football).toBeChecked();
        await expect(green).not.toBeChecked();
        await expect(form.locator('input[type="radio"]:checked')).toHaveCount(2);
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: #blue is checked again and Red/Green are unchecked.
        await expect(blue).toBeChecked();
        await expect(red).not.toBeChecked();
        await expect(green).not.toBeChecked();

        // expect: No sport radio is checked.
        await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);

        // expect: #result resets to Color: blue, Sport: none.
        await expect(result).toHaveText('Color: blue, Sport: none');
      });
    });
  });
});

// From disabled-hockey.spec.ts
test.describe('disabled-hockey', () => {
  test.describe('Initial state and pointer selection', () => {
    test('@regression Disabled Hockey cannot be selected and clicking its text does nothing', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;
      let form: import('@playwright/test').Locator;
      let hockey: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');
        form = page.locator('form#radio-buttons');
        hockey = page.locator('input[name="sport"][value="hockey"]');

        // expect: input[name="sport"][value="hockey"] is disabled (isDisabled() is true and it matches :disabled).
        await expect(hockey).toBeDisabled();
        await expect(hockey).toBeDisabled();
        await expect(page.locator('input[name="sport"][value="hockey"]:disabled')).toHaveCount(1);

        // expect: #result is Color: blue, Sport: none; no sport radio is checked.
        await expect(result).toHaveText('Color: blue, Sport: none');
        await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);
      });

      await test.step('Attempt to click the disabled Hockey input with a short timeout (e.g. 2000 ms).', async () => {
        let clickFailed = false;
        try {
          await hockey.click({ timeout: 2000 });
        } catch {
          clickFailed = true;
        }

        // expect: The click does not complete (Playwright times out waiting for the element to be enabled).
        expect(clickFailed).toBe(true);

        // expect: Hockey remains unchecked and #result remains Color: blue, Sport: none.
        await expect(hockey).not.toBeChecked();
        await expect(result).toHaveText('Color: blue, Sport: none');
      });

      await test.step('Click the visible text "Hockey (not available)" in the sport fieldset.', async () => {
        const point = await page.evaluate(() => {
          const fieldset = document.querySelector('form#radio-buttons fieldset:nth-of-type(2)');
          if (!fieldset) return null;
          const label = 'Hockey (not available)';
          const walker = document.createTreeWalker(fieldset, NodeFilter.SHOW_TEXT);
          let node = walker.nextNode();
          while (node) {
            const text = node.textContent ?? '';
            const index = text.indexOf(label);
            if (index !== -1) {
              const range = document.createRange();
              range.setStart(node, index);
              range.setEnd(node, index + label.length);
              const rect = range.getBoundingClientRect();
              return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
            }
            node = walker.nextNode();
          }
          return null;
        });
        if (!point) throw new Error('Hockey text not found');
        await page.mouse.click(point.x, point.y);

        // expect: Hockey remains unchecked and no sport radio is checked.
        await expect(hockey).not.toBeChecked();
        await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);

        // expect: #result remains Color: blue, Sport: none.
        await expect(result).toHaveText('Color: blue, Sport: none');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Initial state and pointer selection', () => {
    test('@regression Initial state, groups, labels and disabled option', async ({ page }) => {
      let form: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/radio_buttons.', async () => {
        const response = await page.goto('/radio_buttons');

        // expect: The response status is 200 and document title is "The Internet".
        expect(response?.status()).toBe(200);
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Radio Buttons" is visible.
        await expect(page.getByRole('heading', { name: 'Radio Buttons', level: 3 })).toBeVisible();
      });

      await test.step('Inspect the form and fieldsets.', async () => {
        form = page.locator('form#radio-buttons');

        // expect: Form #radio-buttons exists and has no action or method attributes.
        await expect(form).toHaveCount(1);
        expect(await form.evaluate((el) => el.hasAttribute('action'))).toBe(false);
        expect(await form.evaluate((el) => el.hasAttribute('method'))).toBe(false);

        // expect: The form has no submit or reset buttons.
        await expect(form.locator('button, input[type="submit"], input[type="reset"]')).toHaveCount(
          0,
        );

        // expect: Legends are exactly "Favorite color" and "Favorite sport".
        await expect(page.locator('legend')).toHaveText(['Favorite color', 'Favorite sport']);
      });

      await test.step('Inspect the color group.', async () => {
        const colorInputs = form.locator('input[type="radio"][name="color"]');

        // expect: There are 3 inputs named color with ids/values red/red, blue/blue, green/green; all are enabled.
        await expect(colorInputs).toHaveCount(3);
        expect(
          await colorInputs.evaluateAll((els) =>
            els.map((el) => ({
              id: el.id,
              value: (el as HTMLInputElement).value,
              disabled: (el as HTMLInputElement).disabled,
            })),
          ),
        ).toEqual([
          { id: 'red', value: 'red', disabled: false },
          { id: 'blue', value: 'blue', disabled: false },
          { id: 'green', value: 'green', disabled: false },
        ]);

        // expect: Labels are label[for=red] "Red", label[for=blue] "Blue", label[for=green] "Green".
        await expect(page.locator('label[for="red"]')).toHaveText('Red');
        await expect(page.locator('label[for="blue"]')).toHaveText('Blue');
        await expect(page.locator('label[for="green"]')).toHaveText('Green');

        // expect: Only #blue is checked, and only #blue has a checked attribute.
        await expect(page.locator('#blue')).toBeChecked();
        await expect(page.locator('#red')).not.toBeChecked();
        await expect(page.locator('#green')).not.toBeChecked();
        expect(await page.locator('#blue').evaluate((el) => el.hasAttribute('checked'))).toBe(true);
        expect(await page.locator('#red').evaluate((el) => el.hasAttribute('checked'))).toBe(false);
        expect(await page.locator('#green').evaluate((el) => el.hasAttribute('checked'))).toBe(
          false,
        );

        // expect: getByLabel('Red'), getByLabel('Blue'), and getByLabel('Green') each match 1 element; getByRole('radio', { name: 'Red' }) matches 1.
        await expect(page.getByLabel('Red')).toHaveCount(1);
        await expect(page.getByLabel('Blue')).toHaveCount(1);
        await expect(page.getByLabel('Green')).toHaveCount(1);
        await expect(page.getByRole('radio', { name: 'Red' })).toHaveCount(1);
      });

      await test.step('Inspect the sport group.', async () => {
        const sportInputs = form.locator('input[type="radio"][name="sport"]');

        // expect: There are 3 inputs named sport with values football, tennis, hockey; none has an id.
        await expect(sportInputs).toHaveCount(3);
        expect(
          await sportInputs.evaluateAll((els) =>
            els.map((el) => ({
              id: el.id,
              value: (el as HTMLInputElement).value,
            })),
          ),
        ).toEqual([
          { id: '', value: 'football' },
          { id: '', value: 'tennis' },
          { id: '', value: 'hockey' },
        ]);

        // expect: All three are unchecked; football and tennis are enabled; hockey is disabled.
        await expect(sportInputs.nth(0)).not.toBeChecked();
        await expect(sportInputs.nth(1)).not.toBeChecked();
        await expect(sportInputs.nth(2)).not.toBeChecked();
        await expect(sportInputs.nth(0)).toBeEnabled();
        await expect(sportInputs.nth(1)).toBeEnabled();
        await expect(sportInputs.nth(2)).toBeDisabled();

        // expect: None of the sport inputs has an associated label (labels.length === 0), and getByLabel('Football') and getByRole('radio', { name: 'Football' }) each match 0 elements.
        expect(
          await sportInputs.evaluateAll((els) =>
            els.map((el) => (el as HTMLInputElement).labels?.length ?? 0),
          ),
        ).toEqual([0, 0, 0]);
        await expect(page.getByLabel('Football')).toHaveCount(0);
        await expect(page.getByRole('radio', { name: 'Football' })).toHaveCount(0);

        // expect: getByRole('radio') matches 6 radios total.
        await expect(page.getByRole('radio')).toHaveCount(6);
      });

      await test.step('Read the result text.', async () => {
        // expect: #result text is exactly Color: blue, Sport: none.
        await expect(page.locator('#result')).toHaveText('Color: blue, Sport: none');
      });
    });
  });
});

// From keyboard-color-arrows.spec.ts
test.describe('keyboard-color-arrows', () => {
  test.describe('Combined state, keyboard navigation and reset', () => {
    test('@regression Arrow keys cycle and wrap within the color group while updating the result', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons and focus the checked #blue radio.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');
        await page.locator('#blue').focus();

        // expect: document.activeElement is #blue and #result is Color: blue, Sport: none.
        expect(await page.evaluate(() => document.activeElement?.id)).toBe('blue');
        await expect(result).toHaveText('Color: blue, Sport: none');
      });

      await test.step('Press ArrowDown.', async () => {
        await page.keyboard.press('ArrowDown');

        // expect: #green is focused and checked; #result is Color: green, Sport: none.
        await expect(page.locator('#green')).toBeFocused();
        await expect(page.locator('#green')).toBeChecked();
        await expect(result).toHaveText('Color: green, Sport: none');
      });

      await test.step('Press ArrowDown again.', async () => {
        await page.keyboard.press('ArrowDown');

        // expect: #red is focused and checked; #result is Color: red, Sport: none.
        await expect(page.locator('#red')).toBeFocused();
        await expect(page.locator('#red')).toBeChecked();
        await expect(result).toHaveText('Color: red, Sport: none');
      });

      await test.step('Press ArrowDown again.', async () => {
        await page.keyboard.press('ArrowDown');

        // expect: Selection wraps to #blue; #blue is focused and checked; #result is Color: blue, Sport: none.
        await expect(page.locator('#blue')).toBeFocused();
        await expect(page.locator('#blue')).toBeChecked();
        await expect(result).toHaveText('Color: blue, Sport: none');
      });

      await test.step('Press ArrowUp.', async () => {
        await page.keyboard.press('ArrowUp');

        // expect: Selection wraps backward to #red; #red is focused and checked; #result is Color: red, Sport: none.
        await expect(page.locator('#red')).toBeFocused();
        await expect(page.locator('#red')).toBeChecked();
        await expect(result).toHaveText('Color: red, Sport: none');
      });

      await test.step('Press ArrowRight, then press Space.', async () => {
        await page.keyboard.press('ArrowRight');

        // expect: After ArrowRight, #blue is focused and checked with #result Color: blue, Sport: none.
        await expect(page.locator('#blue')).toBeFocused();
        await expect(page.locator('#blue')).toBeChecked();
        await expect(result).toHaveText('Color: blue, Sport: none');

        await page.keyboard.press('Space');

        // expect: After Space on the already-checked Blue, #blue stays checked and #result remains Color: blue, Sport: none.
        await expect(page.locator('#blue')).toBeChecked();
        await expect(result).toHaveText('Color: blue, Sport: none');
      });
    });
  });
});

// From keyboard-space-and-enter.spec.ts
test.describe('keyboard-space-and-enter', () => {
  test.describe('Combined state, keyboard navigation and reset', () => {
    test('@regression Space selects a focused unchecked radio; Enter does not submit', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons and programmatically focus the unchecked #red radio.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');
        await page.locator('#red').focus();

        // expect: #red is focused, #red is not checked, and #blue is checked.
        await expect(page.locator('#red')).toBeFocused();
        await expect(page.locator('#red')).not.toBeChecked();
        await expect(page.locator('#blue')).toBeChecked();
      });

      await test.step('Press Space.', async () => {
        await page.keyboard.press('Space');

        // expect: #red becomes checked and #blue becomes unchecked.
        await expect(page.locator('#red')).toBeChecked();
        await expect(page.locator('#blue')).not.toBeChecked();

        // expect: #result becomes Color: red, Sport: none.
        await expect(result).toHaveText('Color: red, Sport: none');
      });

      await test.step('Reload the page (page.reload()) and focus the unchecked #red radio again.', async () => {
        await page.reload();
        await expect(page.locator('#blue')).toBeChecked();
        await expect(result).toHaveText('Color: blue, Sport: none');
        await page.locator('#red').focus();
      });

      await test.step('Press Enter.', async () => {
        await page.keyboard.press('Enter');

        // expect: The page URL remains https://the-internet.herokuapp.com/radio_buttons (no navigation or submission).
        await expect(page).toHaveURL('/radio_buttons');

        // expect: #red remains unchecked and #blue remains checked.
        await expect(page.locator('#red')).not.toBeChecked();
        await expect(page.locator('#blue')).toBeChecked();

        // expect: #result remains Color: blue, Sport: none.
        await expect(result).toHaveText('Color: blue, Sport: none');
      });
    });
  });
});

// From keyboard-sport-and-tab-order.spec.ts
test.describe('keyboard-sport-and-tab-order', () => {
  test.describe('Combined state, keyboard navigation and reset', () => {
    test('@regression Keyboard sport navigation skips disabled Hockey; Tab moves between groups at the checked color', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;
      let blue: import('@playwright/test').Locator;
      let football: import('@playwright/test').Locator;
      let tennis: import('@playwright/test').Locator;
      let hockey: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');
        blue = page.locator('#blue');
        football = page.locator('input[name="sport"][value="football"]');
        tennis = page.locator('input[name="sport"][value="tennis"]');
        hockey = page.locator('input[name="sport"][value="hockey"]');

        // expect: #blue is checked, no sport radio is checked, and #result is Color: blue, Sport: none.
        await expect(blue).toBeChecked();
        await expect(page.locator('input[name="sport"]:checked')).toHaveCount(0);
        await expect(result).toHaveText('Color: blue, Sport: none');

        await page.evaluate(() => {
          const hockeyInput = document.querySelector(
            'input[name="sport"][value="hockey"]',
          ) as HTMLInputElement;
          const state = window as unknown as { __hockeyEverChecked?: boolean };
          state.__hockeyEverChecked = hockeyInput.checked;
          hockeyInput.addEventListener('change', () => {
            if (hockeyInput.checked) state.__hockeyEverChecked = true;
          });
        });
      });

      await test.step('Focus #blue and press Tab; then press Shift+Tab.', async () => {
        await blue.focus();
        await page.keyboard.press('Tab');

        // expect: After Tab, focus moves from the color group to the Football sport input (input[name="sport"][value="football"]), because the color group is a single tab stop at the checked Blue radio.
        await expect(football).toBeFocused();

        await page.keyboard.press('Shift+Tab');

        // expect: After Shift+Tab from Football, focus returns to #blue.
        await expect(blue).toBeFocused();
      });

      await test.step('Focus the Football sport input (input[name="sport"][value="football"]) and press ArrowDown.', async () => {
        await football.focus();
        await page.keyboard.press('ArrowDown');

        // expect: Tennis becomes focused and checked; Football and Hockey are unchecked.
        await expect(tennis).toBeFocused();
        await expect(tennis).toBeChecked();
        await expect(football).not.toBeChecked();
        await expect(hockey).not.toBeChecked();

        // expect: #result becomes Color: blue, Sport: tennis.
        await expect(result).toHaveText('Color: blue, Sport: tennis');
      });

      await test.step('Press ArrowDown again.', async () => {
        await page.keyboard.press('ArrowDown');

        // expect: Focus and selection move to Football (skipping the disabled Hockey option and wrapping).
        await expect(football).toBeFocused();
        await expect(hockey).not.toBeFocused();

        // expect: Football is checked; Tennis and Hockey are unchecked.
        await expect(football).toBeChecked();
        await expect(tennis).not.toBeChecked();
        await expect(hockey).not.toBeChecked();

        // expect: #result becomes Color: blue, Sport: football.
        await expect(result).toHaveText('Color: blue, Sport: football');

        // expect: The disabled Hockey radio was never checked during the keyboard navigation.
        await expect(hockey).not.toBeChecked();
        expect(
          await page.evaluate(
            () => (window as unknown as { __hockeyEverChecked?: boolean }).__hockeyEverChecked,
          ),
        ).toBe(false);
      });
    });
  });
});

// From select-color-input.spec.ts
test.describe('select-color-input', () => {
  test.describe('Initial state and pointer selection', () => {
    test('@regression Selecting a color by clicking its input updates the result and exclusivity', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;
      let form: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');
        form = page.locator('form#radio-buttons');

        // expect: #result is Color: blue, Sport: none.
        await expect(result).toHaveText('Color: blue, Sport: none');
      });

      await test.step('Click #green.', async () => {
        await page.locator('#green').click();

        // expect: #result becomes Color: green, Sport: none.
        await expect(result).toHaveText('Color: green, Sport: none');

        // expect: #green is checked; #blue and #red are not checked.
        await expect(page.locator('#green')).toBeChecked();
        await expect(page.locator('#blue')).not.toBeChecked();
        await expect(page.locator('#red')).not.toBeChecked();

        // expect: Only one radio in the color group is checked, and only one radio overall is checked.
        await expect(form.locator('input[name="color"]:checked')).toHaveCount(1);
        await expect(form.locator('input[type="radio"]:checked')).toHaveCount(1);

        // expect: #green has a checked attribute and #blue does not.
        expect(await page.locator('#green').evaluate((el) => el.hasAttribute('checked'))).toBe(
          true,
        );
        expect(await page.locator('#blue').evaluate((el) => el.hasAttribute('checked'))).toBe(
          false,
        );
      });

      await test.step('Click #red.', async () => {
        await page.locator('#red').click();

        // expect: #result becomes Color: red, Sport: none.
        await expect(result).toHaveText('Color: red, Sport: none');

        // expect: #red is checked; #green and #blue are not checked.
        await expect(page.locator('#red')).toBeChecked();
        await expect(page.locator('#green')).not.toBeChecked();
        await expect(page.locator('#blue')).not.toBeChecked();

        // expect: Exactly one radio overall is checked.
        await expect(form.locator('input[type="radio"]:checked')).toHaveCount(1);
      });
    });
  });
});

// From select-color-label.spec.ts
test.describe('select-color-label', () => {
  test.describe('Initial state and pointer selection', () => {
    test('@regression Selecting a color through its associated label', async ({ page }) => {
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');

        // expect: #result is Color: blue, Sport: none.
        await expect(result).toHaveText('Color: blue, Sport: none');
      });

      await test.step("Click the Green color label (e.g. page.getByLabel('Green') or label[for=green]).", async () => {
        await page.locator('label[for="green"]').click();

        // expect: #green becomes checked and #blue is unchecked.
        await expect(page.locator('#green')).toBeChecked();
        await expect(page.locator('#blue')).not.toBeChecked();

        // expect: #result becomes Color: green, Sport: none.
        await expect(result).toHaveText('Color: green, Sport: none');
      });

      await test.step('Click label[for=red].', async () => {
        await page.locator('label[for="red"]').click();

        // expect: #red becomes checked; #green and #blue are not checked.
        await expect(page.locator('#red')).toBeChecked();
        await expect(page.locator('#green')).not.toBeChecked();
        await expect(page.locator('#blue')).not.toBeChecked();

        // expect: #result becomes Color: red, Sport: none.
        await expect(result).toHaveText('Color: red, Sport: none');
      });
    });
  });
});

// From select-sport-input-vs-text.spec.ts
test.describe('select-sport-input-vs-text', () => {
  test.describe('Initial state and pointer selection', () => {
    test('@regression Sport selection requires the radio input; adjacent text is not a label', async ({
      page,
    }) => {
      let result: import('@playwright/test').Locator;
      let form: import('@playwright/test').Locator;
      let football: import('@playwright/test').Locator;
      let tennis: import('@playwright/test').Locator;
      let hockey: import('@playwright/test').Locator;

      await test.step('Navigate to /radio_buttons.', async () => {
        await page.goto('/radio_buttons');
        result = page.locator('#result');
        form = page.locator('form#radio-buttons');
        football = page.locator('input[name="sport"][value="football"]');
        tennis = page.locator('input[name="sport"][value="tennis"]');
        hockey = page.locator('input[name="sport"][value="hockey"]');

        // expect: No sport radio is checked and #result is Color: blue, Sport: none.
        await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);
        await expect(result).toHaveText('Color: blue, Sport: none');
      });

      await test.step('Click the Football input input[name="sport"][value="football"].', async () => {
        await football.click();

        // expect: Football is checked; Tennis and Hockey are not checked and Hockey stays disabled.
        await expect(football).toBeChecked();
        await expect(tennis).not.toBeChecked();
        await expect(hockey).not.toBeChecked();
        await expect(hockey).toBeDisabled();

        // expect: Exactly one sport radio is checked.
        await expect(form.locator('input[name="sport"]:checked')).toHaveCount(1);

        // expect: #result becomes Color: blue, Sport: football.
        await expect(result).toHaveText('Color: blue, Sport: football');
      });

      await test.step('Click the Tennis input input[name="sport"][value="tennis"].', async () => {
        await tennis.click();

        // expect: Tennis is checked; Football is unchecked.
        await expect(tennis).toBeChecked();
        await expect(football).not.toBeChecked();

        // expect: Exactly one sport radio is checked.
        await expect(form.locator('input[name="sport"]:checked')).toHaveCount(1);

        // expect: #result becomes Color: blue, Sport: tennis.
        await expect(result).toHaveText('Color: blue, Sport: tennis');
      });

      await test.step('Click the visible text "Football" beside the sport inputs (the text node only, not the input).', async () => {
        const point = await page.evaluate(() => {
          const fieldset = document.querySelector('form#radio-buttons fieldset:nth-of-type(2)');
          if (!fieldset) return null;
          const walker = document.createTreeWalker(fieldset, NodeFilter.SHOW_TEXT);
          let node = walker.nextNode();
          while (node) {
            const text = node.textContent ?? '';
            const index = text.indexOf('Football');
            if (index !== -1) {
              const range = document.createRange();
              range.setStart(node, index);
              range.setEnd(node, index + 'Football'.length);
              const rect = range.getBoundingClientRect();
              return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
            }
            node = walker.nextNode();
          }
          return null;
        });
        if (!point) throw new Error('Football text not found');
        await page.mouse.click(point.x, point.y);

        // expect: The Football radio remains unchecked (clicking the text does not toggle it).
        await expect(football).not.toBeChecked();

        // expect: Tennis remains checked and #result remains Color: blue, Sport: tennis.
        await expect(tennis).toBeChecked();
        await expect(result).toHaveText('Color: blue, Sport: tennis');
      });
    });
  });
});
