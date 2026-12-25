// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From arrow-keys-wheel.spec.ts
test.describe('arrow-keys-wheel', () => {
  test.describe('Validation and edge cases', () => {
    test('@regression Arrow key stepping and mouse wheel changes', async ({ page }) => {
      let input: import('@playwright/test').Locator;

      await test.step('Navigate to /inputs, focus the empty input and press ArrowUp, ArrowUp, ArrowDown.', async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        await input.focus();
        await page.keyboard.press('ArrowUp');

        // expect: First ArrowUp sets value '1'; second ArrowUp sets value '2'; ArrowDown sets value '1'.
        await expect(input).toHaveValue('1');
        await page.keyboard.press('ArrowUp');
        await expect(input).toHaveValue('2');
        await page.keyboard.press('ArrowDown');
        await expect(input).toHaveValue('1');
      });

      await test.step("Fill '2.5' and press ArrowUp; then fill '2.5' and press ArrowDown.", async () => {
        await input.fill('2.5');
        await page.keyboard.press('ArrowUp');

        // expect: ArrowUp yields '3' (rounded up to the next step).
        await expect(input).toHaveValue('3');

        await input.fill('2.5');
        await page.keyboard.press('ArrowDown');

        // expect: ArrowDown yields '2' (rounded down to the step).
        await expect(input).toHaveValue('2');
      });

      await test.step("Fill '1e2' and press ArrowUp.", async () => {
        await input.fill('1e2');
        await page.keyboard.press('ArrowUp');

        // expect: Value becomes '101'.
        await expect(input).toHaveValue('101');
      });

      await test.step("Fill '0' and press ArrowDown; fill '0.5' and press ArrowUp; fill '-1' and press ArrowDown.", async () => {
        await input.fill('0');
        await page.keyboard.press('ArrowDown');

        // expect: Values become '-1', '1' and '-2' respectively.
        await expect(input).toHaveValue('-1');

        await input.fill('0.5');
        await page.keyboard.press('ArrowUp');
        await expect(input).toHaveValue('1');

        await input.fill('-1');
        await page.keyboard.press('ArrowDown');
        await expect(input).toHaveValue('-2');
      });

      await test.step("Fill '5' (input remains focused), move the mouse over the input and call `page.mouse.wheel(0, 100)`.", async () => {
        await input.fill('5');
        await expect(input).toHaveValue('5');
        const box = await input.boundingBox();
        expect(box).not.toBeNull();
        await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
        await page.mouse.wheel(0, 100);

        // expect: The value changes to '4' (wheel over the focused number input steps the value).
        await expect(input).toHaveValue('4');
      });
    });
  });
});

// From blur-enter-reload.spec.ts
test.describe('blur-enter-reload', () => {
  test.describe('Blur, Enter and reload behavior', () => {
    test('@regression Blur keeps value, Enter does not submit and reload resets the field', async ({
      page,
    }) => {
      let input: import('@playwright/test').Locator;
      let readInput: () => Promise<{
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      }>;
      let state: {
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      };

      await test.step("Navigate to /inputs and fill the input with '42'.", async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        readInput = () =>
          input.evaluate((el: HTMLInputElement) => ({
            value: el.value,
            valueAsNumber: Number.isNaN(el.valueAsNumber) ? Number.NaN : el.valueAsNumber,
            valid: el.validity.valid,
            badInput: el.validity.badInput,
            stepMismatch: el.validity.stepMismatch,
            message: el.validationMessage,
          }));

        await input.fill('42');

        // expect: Value is '42'.
        await expect(input).toHaveValue('42');
      });

      await test.step('Press Tab to move focus away, then inspect the input.', async () => {
        await page.keyboard.press('Tab');

        // expect: Focus is no longer on the input and its value is still '42' (blur keeps the value).
        expect(await input.evaluate((el) => document.activeElement !== el)).toBe(true);
        await expect(input).toHaveValue('42');
      });

      await test.step('Focus the input, press Enter and wait briefly.', async () => {
        await input.focus();
        await page.keyboard.press('Enter');
        // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: Enter must not submit or navigate
        await page.waitForTimeout(300);

        // expect: Value is still '42', page URL is still https://the-internet.herokuapp.com/inputs and no navigation/submission occurs.
        await expect(input).toHaveValue('42');
        expect(page.url()).toBe(fullUrl('/inputs'));
      });

      await test.step("Fill with '-', press Tab (blur), then click back into the input and type '5'.", async () => {
        await input.fill('');
        await input.focus();
        await page.keyboard.type('-');
        await page.keyboard.press('Tab');

        // expect: After Tab the value is '' with badInput true and validationMessage 'Please enter a number.' (the incomplete sign is not cleared to a number).
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);
        expect(state.message).toBe('Please enter a number.');

        await input.click();
        await page.keyboard.type('5');

        // expect: After clicking back and typing '5', the value becomes '-5' with valueAsNumber -5 and validity.valid true (the pending sign is retained in the editor buffer).
        await expect(input).toHaveValue('-5');
        state = await readInput();
        expect(state.valueAsNumber).toBe(-5);
        expect(state.valid).toBe(true);
      });

      await test.step('Reload the page (`page.reload()`).', async () => {
        await page.reload();

        // expect: The input value is '' and valueAsNumber is NaN.
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(Number.isNaN(state.valueAsNumber)).toBe(true);

        // expect: validity.valid is true, badInput false and the input does not match `:invalid`.
        expect(state.valid).toBe(true);
        expect(state.badInput).toBe(false);
        expect(await input.evaluate((el: HTMLInputElement) => el.matches(':invalid'))).toBe(false);
      });
    });
  });
});

// From decimal-step-validation.spec.ts
test.describe('decimal-step-validation', () => {
  test.describe('Validation and edge cases', () => {
    test('@regression Decimal values are retained but fail default step validation', async ({
      page,
    }) => {
      let input: import('@playwright/test').Locator;
      let readInput: () => Promise<{
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      }>;
      let state: {
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      };

      await test.step("Navigate to /inputs and fill '3.14'.", async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        readInput = () =>
          input.evaluate((el: HTMLInputElement) => ({
            value: el.value,
            valueAsNumber: Number.isNaN(el.valueAsNumber) ? Number.NaN : el.valueAsNumber,
            valid: el.validity.valid,
            badInput: el.validity.badInput,
            stepMismatch: el.validity.stepMismatch,
            message: el.validationMessage,
          }));

        await input.fill('3.14');

        // expect: Value is '3.14' and valueAsNumber is 3.14.
        await expect(input).toHaveValue('3.14');
        state = await readInput();
        expect(state.valueAsNumber).toBe(3.14);

        // expect: validity.valid is false, badInput is false and stepMismatch is true.
        expect(state.valid).toBe(false);
        expect(state.badInput).toBe(false);
        expect(state.stepMismatch).toBe(true);

        // expect: validationMessage is 'Please enter a valid value. The two nearest valid values are 3 and 4.'.
        expect(state.message).toBe(
          'Please enter a valid value. The two nearest valid values are 3 and 4.',
        );

        // expect: The input matches `:invalid` and not `:valid`.
        const matches = await input.evaluate((el: HTMLInputElement) => ({
          invalid: el.matches(':invalid'),
          valid: el.matches(':valid'),
        }));
        expect(matches.invalid).toBe(true);
        expect(matches.valid).toBe(false);
      });

      await test.step("Fill '0.5'.", async () => {
        await input.fill('0.5');

        // expect: Value '0.5' is retained with valueAsNumber 0.5, validity.valid false and stepMismatch true.
        await expect(input).toHaveValue('0.5');
        state = await readInput();
        expect(state.valueAsNumber).toBe(0.5);
        expect(state.valid).toBe(false);
        expect(state.stepMismatch).toBe(true);

        // expect: validationMessage is 'Please enter a valid value. The two nearest valid values are 0 and 1.'.
        expect(state.message).toBe(
          'Please enter a valid value. The two nearest valid values are 0 and 1.',
        );
      });

      await test.step("Fill '1.5' and then '1e-2'.", async () => {
        await input.fill('1.5');

        // expect: '1.5' keeps value '1.5', stepMismatch true and validationMessage 'Please enter a valid value. The two nearest valid values are 1 and 2.'.
        await expect(input).toHaveValue('1.5');
        state = await readInput();
        expect(state.stepMismatch).toBe(true);
        expect(state.message).toBe(
          'Please enter a valid value. The two nearest valid values are 1 and 2.',
        );

        await input.fill('1e-2');

        // expect: '1e-2' keeps value '1e-2' with valueAsNumber 0.01, validity.valid false and stepMismatch true.
        await expect(input).toHaveValue('1e-2');
        state = await readInput();
        expect(state.valueAsNumber).toBe(0.01);
        expect(state.valid).toBe(false);
        expect(state.stepMismatch).toBe(true);
      });

      await test.step("Fill '1.0'.", async () => {
        await input.fill('1.0');

        // expect: Value is retained as '1.0' with valueAsNumber 1, validity.valid true and stepMismatch false (value is an integer multiple of step 1).
        await expect(input).toHaveValue('1.0');
        state = await readInput();
        expect(state.valueAsNumber).toBe(1);
        expect(state.valid).toBe(true);
        expect(state.stepMismatch).toBe(false);
      });

      await test.step("Reload, focus the empty input and type '1,5' (comma decimal separator).", async () => {
        await page.reload();
        await input.focus();
        await page.keyboard.type('1,5');

        // expect: Value becomes '1.5' (comma converted to a dot) with valueAsNumber 1.5.
        await expect(input).toHaveValue('1.5');
        state = await readInput();
        expect(state.valueAsNumber).toBe(1.5);

        // expect: validity.valid is false, badInput false and stepMismatch true.
        expect(state.valid).toBe(false);
        expect(state.badInput).toBe(false);
        expect(state.stepMismatch).toBe(true);
      });

      await test.step("Reload, focus the empty input and type '1.2.3'.", async () => {
        await page.reload();
        await input.focus();
        await page.keyboard.type('1.2.3');

        // expect: Value becomes '1.23' (second dot ignored) with valueAsNumber 1.23.
        await expect(input).toHaveValue('1.23');
        state = await readInput();
        expect(state.valueAsNumber).toBe(1.23);

        // expect: validity.valid is false, stepMismatch true and validationMessage 'Please enter a valid value. The two nearest valid values are 1 and 2.'.
        expect(state.valid).toBe(false);
        expect(state.stepMismatch).toBe(true);
        expect(state.message).toBe(
          'Please enter a valid value. The two nearest valid values are 1 and 2.',
        );
      });

      await test.step("Reload and call `fill('1,234')`.", async () => {
        await page.reload();
        let error: Error | undefined;
        try {
          await input.fill('1,234');
        } catch (e) {
          error = e as Error;
        }

        // expect: As with other non-numeric fill text, it rejects with 'Cannot type text into input[type=number]' and leaves the value empty.
        expect(error).toBeDefined();
        expect(error!.message).toContain('Cannot type text into input[type=number]');
        await expect(input).toHaveValue('');
      });
    });
  });
});

// From fill-rejects-nonnumeric.spec.ts
test.describe('fill-rejects-nonnumeric', () => {
  test.describe('Validation and edge cases', () => {
    test('@regression Playwright fill rejects non-numeric text and keeps the previous value', async ({
      page,
    }) => {
      let input: import('@playwright/test').Locator;
      let readInput: () => Promise<{
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      }>;
      let state: {
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      };

      await test.step("Navigate to /inputs and fill the input with '42'.", async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        readInput = () =>
          input.evaluate((el: HTMLInputElement) => ({
            value: el.value,
            valueAsNumber: Number.isNaN(el.valueAsNumber) ? Number.NaN : el.valueAsNumber,
            valid: el.validity.valid,
            badInput: el.validity.badInput,
            stepMismatch: el.validity.stepMismatch,
            message: el.validationMessage,
          }));

        await input.fill('42');

        // expect: Value is '42' and validity.valid is true.
        await expect(input).toHaveValue('42');
        state = await readInput();
        expect(state.valid).toBe(true);
      });

      await test.step("Attempt `locator.fill('abc')`, then `fill('.')`, `fill('-')`, `fill('e')`, `fill('1e')` and `fill('1,234')` one at a...", async () => {
        for (const value of ['abc', '.', '-', 'e', '1e', '1,234']) {
          let error: Error | undefined;
          try {
            await input.fill(value);
          } catch (e) {
            error = e as Error;
          }

          // expect: Each fill call rejects with an error message containing 'Cannot type text into input[type=number]'.
          expect(error, `fill(${JSON.stringify(value)}) should reject`).toBeDefined();
          expect(error!.message).toContain('Cannot type text into input[type=number]');

          // expect: After every failed fill, the input value is still '42' and validity.valid remains true.
          await expect(input).toHaveValue('42');
          state = await readInput();
          expect(state.valid).toBe(true);
        }
      });

      await test.step("Call `fill('3.')` (catch/observe the result).", async () => {
        let fillThreeDotError: Error | undefined;
        try {
          await input.fill('3.');
        } catch (e) {
          fillThreeDotError = e as Error;
        }

        // expect: Fill does not throw; the value becomes '' with badInput true, validity.valid false and validationMessage 'Please enter a number.'.
        expect(fillThreeDotError).toBeUndefined();
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);
        expect(state.valid).toBe(false);
        expect(state.message).toBe('Please enter a number.');
      });

      await test.step("Call `fill('1e309')`.", async () => {
        let fillOverflowError: Error | undefined;
        try {
          await input.fill('1e309');
        } catch (e) {
          fillOverflowError = e as Error;
        }

        // expect: Fill does not throw; value becomes '' with badInput true and validity.valid false.
        expect(fillOverflowError).toBeUndefined();
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);
        expect(state.valid).toBe(false);
      });

      await test.step("Call `fill('+5')` and then `fill(' 7 ')`.", async () => {
        await input.fill('+5');

        // expect: Value normalizes to '5' then '7', both valid.
        await expect(input).toHaveValue('5');
        state = await readInput();
        expect(state.valid).toBe(true);

        await input.fill(' 7 ');
        await expect(input).toHaveValue('7');
        state = await readInput();
        expect(state.valid).toBe(true);
      });
    });
  });
});

// From incomplete-entry-badinput.spec.ts
test.describe('incomplete-entry-badinput', () => {
  test.describe('Validation and edge cases', () => {
    test('@regression Incomplete numeric entry shows the badInput state', async ({ page }) => {
      let input: import('@playwright/test').Locator;
      let readInput: () => Promise<{
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      }>;
      let state: {
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      };

      await test.step("Navigate to /inputs, focus the empty input and type '-'.", async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        readInput = () =>
          input.evaluate((el: HTMLInputElement) => ({
            value: el.value,
            valueAsNumber: Number.isNaN(el.valueAsNumber) ? Number.NaN : el.valueAsNumber,
            valid: el.validity.valid,
            badInput: el.validity.badInput,
            stepMismatch: el.validity.stepMismatch,
            message: el.validationMessage,
          }));

        await input.focus();
        await page.keyboard.type('-');

        // expect: Value is '' (empty), badInput is true, validity.valid is false.
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);
        expect(state.valid).toBe(false);

        // expect: validationMessage is 'Please enter a number.'.
        expect(state.message).toBe('Please enter a number.');
      });

      await test.step("Type '5' next.", async () => {
        await page.keyboard.type('5');

        // expect: Value becomes '-5' with valueAsNumber -5, badInput false and validity.valid true.
        await expect(input).toHaveValue('-5');
        state = await readInput();
        expect(state.valueAsNumber).toBe(-5);
        expect(state.badInput).toBe(false);
        expect(state.valid).toBe(true);
      });

      await test.step("Reload, focus the empty input, type '5' then '.'.", async () => {
        await page.reload();
        await input.focus();
        await page.keyboard.type('5');
        await page.keyboard.type('.');

        // expect: After '.': value is '' with badInput true and validity.valid false.
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);
        expect(state.valid).toBe(false);

        // expect: Type '5': value becomes '5.5' with valueAsNumber 5.5, badInput false, validity.valid false and stepMismatch true.
        await page.keyboard.type('5');
        await expect(input).toHaveValue('5.5');
        state = await readInput();
        expect(state.valueAsNumber).toBe(5.5);
        expect(state.badInput).toBe(false);
        expect(state.valid).toBe(false);
        expect(state.stepMismatch).toBe(true);
      });

      await test.step("Reload, focus the empty input and type '3', '.', '1', '4' one character at a time.", async () => {
        await page.reload();
        await input.focus();
        await page.keyboard.type('3');

        // expect: After '3': value '3' and valid true.
        await expect(input).toHaveValue('3');
        state = await readInput();
        expect(state.valid).toBe(true);

        await page.keyboard.type('.');

        // expect: After '.': value '' with badInput true.
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);

        await page.keyboard.type('1');

        // expect: After '1': value '3.1' with badInput false and validity.valid false (stepMismatch).
        await expect(input).toHaveValue('3.1');
        state = await readInput();
        expect(state.badInput).toBe(false);
        expect(state.valid).toBe(false);
        expect(state.stepMismatch).toBe(true);

        await page.keyboard.type('4');

        // expect: After '4': value '3.14' with stepMismatch true and validationMessage naming 3 and 4.
        await expect(input).toHaveValue('3.14');
        state = await readInput();
        expect(state.stepMismatch).toBe(true);
        expect(state.message).toBe(
          'Please enter a valid value. The two nearest valid values are 3 and 4.',
        );
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Initial state and accepted numeric formats', () => {
    test('@regression Initial page state and input attributes', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/inputs (baseURL + /inputs).', async () => {
        await page.goto('/inputs');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Inputs' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Inputs' })).toBeVisible();

        // expect: Paragraph text 'Number' is visible.
        await expect(page.locator('.example p')).toBeVisible();
        await expect(page.locator('.example p')).toHaveText('Number');

        // expect: Header/footer links 'Skip to content', home link, 'Elemental Selenium' and 'Sauce Labs' are present.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
        await expect(page.locator('#content')).toBeAttached();
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
      });

      await test.step('Inspect the single input.', async () => {
        const input = page.locator('input[type="number"]');
        const spinbutton = page.getByRole('spinbutton');

        // expect: Exactly one `input[type="number"]` / `getByRole('spinbutton')` exists and is visible and enabled.
        await expect(input).toHaveCount(1);
        await expect(input).toBeVisible();
        await expect(input).toBeEnabled();
        await expect(spinbutton).toHaveCount(1);
        await expect(spinbutton).toBeVisible();
        await expect(spinbutton).toBeEnabled();

        // expect: Its value is '' and `valueAsNumber` is NaN.
        await expect(input).toHaveValue('');
        expect(await input.evaluate((el: HTMLInputElement) => Number.isNaN(el.valueAsNumber))).toBe(
          true,
        );

        // expect: `id`, `name`, `placeholder`, `aria-label`, `min`, `max` and `step` attributes are absent/empty; it is not required, disabled or readonly.
        const attributes = await input.evaluate((el: HTMLInputElement) => ({
          id: el.getAttribute('id'),
          name: el.getAttribute('name'),
          placeholder: el.getAttribute('placeholder'),
          ariaLabel: el.getAttribute('aria-label'),
          min: el.getAttribute('min'),
          max: el.getAttribute('max'),
          step: el.getAttribute('step'),
          required: el.required,
          disabled: el.disabled,
          readOnly: el.readOnly,
        }));
        expect(attributes).toEqual({
          id: null,
          name: null,
          placeholder: null,
          ariaLabel: null,
          min: null,
          max: null,
          step: null,
          required: false,
          disabled: false,
          readOnly: false,
        });

        // expect: `getByLabel('Number')` matches 0 elements (the paragraph is not a label).
        await expect(page.getByLabel('Number')).toHaveCount(0);

        // expect: There is no form element on the page.
        await expect(page.locator('form')).toHaveCount(0);

        // expect: `validity.valid` is true, `badInput` is false and the input does not match `:invalid` initially.
        const validity = await input.evaluate((el: HTMLInputElement) => ({
          valid: el.validity.valid,
          badInput: el.validity.badInput,
          matchesInvalid: el.matches(':invalid'),
        }));
        expect(validity.valid).toBe(true);
        expect(validity.badInput).toBe(false);
        expect(validity.matchesInvalid).toBe(false);
      });
    });
  });
});

// From letters-filtered.spec.ts
test.describe('letters-filtered', () => {
  test.describe('Validation and edge cases', () => {
    test('@regression Letters and mixed alphanumeric input are filtered out', async ({ page }) => {
      let input: import('@playwright/test').Locator;
      let readInput: () => Promise<{
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      }>;
      let state: {
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      };

      await test.step("Navigate to /inputs, focus the empty input and type 'abc'.", async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        readInput = () =>
          input.evaluate((el: HTMLInputElement) => ({
            value: el.value,
            valueAsNumber: Number.isNaN(el.valueAsNumber) ? Number.NaN : el.valueAsNumber,
            valid: el.validity.valid,
            badInput: el.validity.badInput,
            stepMismatch: el.validity.stepMismatch,
            message: el.validationMessage,
          }));

        await input.focus();
        await page.keyboard.type('abc');

        // expect: Value remains '' (letters ignored).
        await expect(input).toHaveValue('');

        // expect: BadInput is false and validity.valid is true.
        state = await readInput();
        expect(state.badInput).toBe(false);
        expect(state.valid).toBe(true);
      });

      await test.step("Fill '5', press End and type 'abc'.", async () => {
        await input.fill('5');
        await page.keyboard.press('End');
        await page.keyboard.type('abc');

        // expect: Value remains '5' and validity.valid is true.
        await expect(input).toHaveValue('5');
        state = await readInput();
        expect(state.valid).toBe(true);
      });

      await test.step("Reload, focus the empty input and type '12abc'.", async () => {
        await page.reload();
        await input.focus();
        await page.keyboard.type('12abc');

        // expect: Value becomes '12' with valueAsNumber 12 and validity.valid true (letters ignored).
        await expect(input).toHaveValue('12');
        state = await readInput();
        expect(state.valueAsNumber).toBe(12);
        expect(state.valid).toBe(true);
      });

      await test.step("Reload, focus the empty input and type 'abc12'.", async () => {
        await page.reload();
        await input.focus();
        await page.keyboard.type('abc12');

        // expect: Value becomes '12' with valueAsNumber 12 and validity.valid true.
        await expect(input).toHaveValue('12');
        state = await readInput();
        expect(state.valueAsNumber).toBe(12);
        expect(state.valid).toBe(true);
      });

      await test.step("Reload, focus and call `keyboard.insertText('123')`, then select all (`ControlOrMeta+a`) and call `keyboard.insertTex...", async () => {
        await page.reload();
        await input.focus();
        await page.keyboard.insertText('123');

        // expect: After inserting '123' the value is '123'.
        await expect(input).toHaveValue('123');

        await page.keyboard.press('ControlOrMeta+a');
        await page.keyboard.insertText('abc');

        // expect: After replacing the selection with 'abc' the value is '' (inserted letters are rejected/ignored).
        await expect(input).toHaveValue('');
      });
    });
  });
});

// From overflow-precision-boundaries.spec.ts
test.describe('overflow-precision-boundaries', () => {
  test.describe('Validation and edge cases', () => {
    test('@regression Overflow, non-finite and precision boundary values', async ({ page }) => {
      let input: import('@playwright/test').Locator;
      let readInput: () => Promise<{
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      }>;
      let state: {
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      };

      await test.step("Navigate to /inputs and fill '1e309', then '-1e309'.", async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        readInput = () =>
          input.evaluate((el: HTMLInputElement) => ({
            value: el.value,
            valueAsNumber: Number.isNaN(el.valueAsNumber) ? Number.NaN : el.valueAsNumber,
            valid: el.validity.valid,
            badInput: el.validity.badInput,
            stepMismatch: el.validity.stepMismatch,
            message: el.validationMessage,
          }));

        await input.fill('1e309');

        // expect: Each results in value '' with badInput true, validity.valid false and validationMessage 'Please enter a number.'.
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);
        expect(state.valid).toBe(false);
        expect(state.message).toBe('Please enter a number.');

        await input.fill('-1e309');
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);
        expect(state.valid).toBe(false);
        expect(state.message).toBe('Please enter a number.');
      });

      await test.step("Fill '1e308'.", async () => {
        await input.fill('1e308');

        // expect: Value is '1e308' with valueAsNumber 1e308, valid true and badInput false.
        await expect(input).toHaveValue('1e308');
        state = await readInput();
        expect(state.valueAsNumber).toBe(1e308);
        expect(state.valid).toBe(true);
        expect(state.badInput).toBe(false);
      });

      await test.step("Reload, focus the empty input and type 'Infinity', then reload and type 'NaN'.", async () => {
        await page.reload();
        await input.focus();
        await page.keyboard.type('Infinity');

        // expect: Both leave value '' with valid true and badInput false (letters are ignored).
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.valid).toBe(true);
        expect(state.badInput).toBe(false);

        await page.reload();
        await input.focus();
        await page.keyboard.type('NaN');
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.valid).toBe(true);
        expect(state.badInput).toBe(false);
      });

      await test.step("Fill '9007199254740993' and then '-9007199254740993'.", async () => {
        await input.fill('9007199254740993');

        // expect: The value string is preserved as '9007199254740993' and '-9007199254740993'.
        await expect(input).toHaveValue('9007199254740993');

        // expect: valueAsNumber is 9007199254740992 and -9007199254740992 respectively (precision limited to IEEE-754 double).
        state = await readInput();
        expect(state.valueAsNumber).toBe(9007199254740992);

        // expect: Both are considered valid with stepMismatch false.
        expect(state.valid).toBe(true);
        expect(state.stepMismatch).toBe(false);

        await input.fill('-9007199254740993');
        await expect(input).toHaveValue('-9007199254740993');
        state = await readInput();
        expect(state.valueAsNumber).toBe(-9007199254740992);
        expect(state.valid).toBe(true);
        expect(state.stepMismatch).toBe(false);
      });
    });
  });
});

// From scientific-notation.spec.ts
test.describe('scientific-notation', () => {
  test.describe('Initial state and accepted numeric formats', () => {
    test('@regression Scientific notation is accepted, including intermediate typing state', async ({
      page,
    }) => {
      let input: import('@playwright/test').Locator;
      let readInput: () => Promise<{
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      }>;
      let state: {
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      };

      await test.step("Navigate to /inputs, fill the input with '1e3', then with '1E3', then with '1e2'.", async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        readInput = () =>
          input.evaluate((el: HTMLInputElement) => ({
            value: el.value,
            valueAsNumber: Number.isNaN(el.valueAsNumber) ? Number.NaN : el.valueAsNumber,
            valid: el.validity.valid,
            badInput: el.validity.badInput,
            stepMismatch: el.validity.stepMismatch,
            message: el.validationMessage,
          }));

        await input.fill('1e3');

        // expect: '1e3' keeps value '1e3' with valueAsNumber 1000 and validity.valid true.
        await expect(input).toHaveValue('1e3');
        state = await readInput();
        expect(state.valueAsNumber).toBe(1000);
        expect(state.valid).toBe(true);

        await input.fill('1E3');

        // expect: '1E3' keeps value '1E3' with valueAsNumber 1000 and validity.valid true.
        await expect(input).toHaveValue('1E3');
        state = await readInput();
        expect(state.valueAsNumber).toBe(1000);
        expect(state.valid).toBe(true);

        await input.fill('1e2');

        // expect: '1e2' keeps value '1e2' with valueAsNumber 100 and validity.valid true.
        await expect(input).toHaveValue('1e2');
        state = await readInput();
        expect(state.valueAsNumber).toBe(100);
        expect(state.valid).toBe(true);
      });

      await test.step("Clear the input, focus it and type '1', 'e', '3' one character at a time with `page.keyboard.type`.", async () => {
        await input.fill('');
        await input.focus();
        await page.keyboard.type('1');

        // expect: After '1': value '1', valid true.
        await expect(input).toHaveValue('1');
        state = await readInput();
        expect(state.valid).toBe(true);

        await page.keyboard.type('e');

        // expect: After 'e': value '' with badInput true and validity.valid false (incomplete exponent is temporarily invalid).
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);
        expect(state.valid).toBe(false);

        await page.keyboard.type('3');

        // expect: After '3': value '1e3', valueAsNumber 1000, badInput false and validity.valid true.
        await expect(input).toHaveValue('1e3');
        state = await readInput();
        expect(state.valueAsNumber).toBe(1000);
        expect(state.badInput).toBe(false);
        expect(state.valid).toBe(true);
      });

      await test.step("Clear the input, focus it and type '5', 'e', '2' one character at a time.", async () => {
        await input.fill('');
        await input.focus();
        await page.keyboard.type('5');
        await page.keyboard.type('e');

        // expect: After 'e': value '' with badInput true.
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(state.badInput).toBe(true);

        await page.keyboard.type('2');

        // expect: After '2': value '5e2' with valueAsNumber 500 and validity.valid true.
        await expect(input).toHaveValue('5e2');
        state = await readInput();
        expect(state.valueAsNumber).toBe(500);
        expect(state.valid).toBe(true);
      });
    });
  });
});

// From valid-integers.spec.ts
test.describe('valid-integers', () => {
  test.describe('Initial state and accepted numeric formats', () => {
    test('@regression Valid integers and sign normalization are accepted', async ({ page }) => {
      let input: import('@playwright/test').Locator;
      let readInput: () => Promise<{
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      }>;
      let state: {
        value: string;
        valueAsNumber: number;
        valid: boolean;
        badInput: boolean;
        stepMismatch: boolean;
        message: string;
      };

      await test.step("Navigate to /inputs and fill the number input with '42'.", async () => {
        await page.goto('/inputs');
        input = page.locator('input[type="number"]');
        readInput = () =>
          input.evaluate((el: HTMLInputElement) => ({
            value: el.value,
            valueAsNumber: Number.isNaN(el.valueAsNumber) ? Number.NaN : el.valueAsNumber,
            valid: el.validity.valid,
            badInput: el.validity.badInput,
            stepMismatch: el.validity.stepMismatch,
            message: el.validationMessage,
          }));

        await input.fill('42');

        // expect: Value is '42' and valueAsNumber is 42.
        await expect(input).toHaveValue('42');
        state = await readInput();
        expect(state.valueAsNumber).toBe(42);

        // expect: validity.valid is true, badInput false, stepMismatch false and validationMessage ''.
        expect(state.valid).toBe(true);
        expect(state.badInput).toBe(false);
        expect(state.stepMismatch).toBe(false);
        expect(state.message).toBe('');
      });

      await test.step("Fill '-10' and then '0'.", async () => {
        await input.fill('-10');

        // expect: '-10' is accepted with valueAsNumber -10 and validity.valid true.
        await expect(input).toHaveValue('-10');
        state = await readInput();
        expect(state.valueAsNumber).toBe(-10);
        expect(state.valid).toBe(true);

        await input.fill('0');

        // expect: '0' is accepted with valueAsNumber 0 and validity.valid true.
        await expect(input).toHaveValue('0');
        state = await readInput();
        expect(state.valueAsNumber).toBe(0);
        expect(state.valid).toBe(true);
      });

      await test.step("Fill '007', then '+5', then '-0'.", async () => {
        await input.fill('007');

        // expect: '007' keeps value '007' with valueAsNumber 7 and validity.valid true.
        await expect(input).toHaveValue('007');
        state = await readInput();
        expect(state.valueAsNumber).toBe(7);
        expect(state.valid).toBe(true);

        await input.fill('+5');

        // expect: '+5' is normalized to value '5' with valueAsNumber 5 and validity.valid true.
        await expect(input).toHaveValue('5');
        state = await readInput();
        expect(state.valueAsNumber).toBe(5);
        expect(state.valid).toBe(true);

        await input.fill('-0');

        // expect: '-0' keeps value '-0' with valueAsNumber 0 (not -0) and validity.valid true.
        await expect(input).toHaveValue('-0');
        state = await readInput();
        expect(state.valueAsNumber).toBe(0);
        expect(Object.is(state.valueAsNumber, -0)).toBe(false);
        expect(state.valid).toBe(true);
      });

      await test.step("Fill ' 7 ' (surrounding spaces), then clear and type ' 42 ' with the keyboard.", async () => {
        await input.fill(' 7 ');

        // expect: Fill normalizes ' 7 ' to '7' (valid); typing ' 42 ' yields value '42' (spaces ignored), also valid.
        await expect(input).toHaveValue('7');
        state = await readInput();
        expect(state.valueAsNumber).toBe(7);
        expect(state.valid).toBe(true);

        await input.fill('');
        await input.focus();
        await page.keyboard.type(' 42 ');
        await expect(input).toHaveValue('42');
        state = await readInput();
        expect(state.valueAsNumber).toBe(42);
        expect(state.valid).toBe(true);
      });

      await test.step("Clear the field with fill('').", async () => {
        await input.fill('');

        // expect: Value is '' and valueAsNumber is NaN; validity.valid is true and badInput false.
        await expect(input).toHaveValue('');
        state = await readInput();
        expect(Number.isNaN(state.valueAsNumber)).toBe(true);
        expect(state.valid).toBe(true);
        expect(state.badInput).toBe(false);
      });
    });
  });
});
