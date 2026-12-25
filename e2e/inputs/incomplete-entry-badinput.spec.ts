// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and edge cases', () => {
  test('Incomplete numeric entry shows the badInput state', async ({ page }) => {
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
