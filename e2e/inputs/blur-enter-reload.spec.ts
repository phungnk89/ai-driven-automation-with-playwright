// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Blur, Enter and reload behavior', () => {
  test('Blur keeps value, Enter does not submit and reload resets the field', async ({ page }) => {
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
