// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and edge cases', () => {
  test('Decimal values are retained but fail default step validation', async ({ page }) => {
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
