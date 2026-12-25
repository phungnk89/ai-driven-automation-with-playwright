// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Validation and edge cases', () => {
  test('Letters and mixed alphanumeric input are filtered out', async ({ page }) => {
    // 1. Navigate to /inputs, focus the empty input and type 'abc'.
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

    await input.focus();
    await page.keyboard.type('abc');

    // expect: Value remains '' (letters ignored).
    await expect(input).toHaveValue('');

    // expect: BadInput is false and validity.valid is true.
    let state = await readInput();
    expect(state.badInput).toBe(false);
    expect(state.valid).toBe(true);

    // 2. Fill '5', press End and type 'abc'.
    await input.fill('5');
    await page.keyboard.press('End');
    await page.keyboard.type('abc');

    // expect: Value remains '5' and validity.valid is true.
    await expect(input).toHaveValue('5');
    state = await readInput();
    expect(state.valid).toBe(true);

    // 3. Reload, focus the empty input and type '12abc'.
    await page.reload();
    await input.focus();
    await page.keyboard.type('12abc');

    // expect: Value becomes '12' with valueAsNumber 12 and validity.valid true (letters ignored).
    await expect(input).toHaveValue('12');
    state = await readInput();
    expect(state.valueAsNumber).toBe(12);
    expect(state.valid).toBe(true);

    // 4. Reload, focus the empty input and type 'abc12'.
    await page.reload();
    await input.focus();
    await page.keyboard.type('abc12');

    // expect: Value becomes '12' with valueAsNumber 12 and validity.valid true.
    await expect(input).toHaveValue('12');
    state = await readInput();
    expect(state.valueAsNumber).toBe(12);
    expect(state.valid).toBe(true);

    // 5. Reload, focus and call `keyboard.insertText('123')`, then select all (`ControlOrMeta+a`) and call `keyboard.insertText('abc')`.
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
