// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and edge cases', () => {
  test('Overflow, non-finite and precision boundary values', async ({ page }) => {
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
