// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and accepted numeric formats', () => {
  test('Scientific notation is accepted, including intermediate typing state', async ({ page }) => {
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
