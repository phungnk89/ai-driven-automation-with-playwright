// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and accepted numeric formats', () => {
  test('Valid integers and sign normalization are accepted', async ({ page }) => {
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
