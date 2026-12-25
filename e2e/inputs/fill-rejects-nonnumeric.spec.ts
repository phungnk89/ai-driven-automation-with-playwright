// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and edge cases', () => {
  test('Playwright fill rejects non-numeric text and keeps the previous value', async ({
    page,
  }) => {
    // 1. Navigate to /inputs and fill the input with '42'.
    await page.goto('/inputs');
    const input = page.locator('input[type="number"]');
    const readInput = () =>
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
    let state = await readInput();
    expect(state.valid).toBe(true);

    // 2. Attempt `locator.fill('abc')`, then `fill('.')`, `fill('-')`, `fill('e')`, `fill('1e')` and `fill('1,234')` one at a time (catching errors).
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

    // 3. Call `fill('3.')` (catch/observe the result).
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

    // 4. Call `fill('1e309')`.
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

    // 5. Call `fill('+5')` and then `fill(' 7 ')`.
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
