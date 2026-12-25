// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Validation and boundaries', () => {
  test('Out-of-range, decimal and non-numeric ages are rejected', async ({ page }) => {
    const age = page.locator('input[name="age"]');
    const submit = page.locator('#submit');
    const ageState = () =>
      age.evaluate((element) => {
        const input = element as HTMLInputElement;
        return {
          value: input.value,
          valid: input.validity.valid,
          rangeUnderflow: input.validity.rangeUnderflow,
          rangeOverflow: input.validity.rangeOverflow,
          stepMismatch: input.validity.stepMismatch,
          validationMessage: input.validationMessage,
        };
      });
    const expectBlocked = async () => {
      await submit.click();
      await expect(page).toHaveURL('/large_form');
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toHaveCount(0);
    };

    let state: {
      value: string;
      valid: boolean;
      rangeUnderflow: boolean;
      rangeOverflow: boolean;
      stepMismatch: boolean;
      validationMessage: string;
    };

    await test.step('Navigate to /large_form and fill `input[name="age"]` with \'121\'.', async () => {
      await page.goto('/large_form');
      await age.fill('121');

      // expect: `validity.valid` is false and `validity.rangeOverflow` is true.
      state = await ageState();
      expect(state.valid).toBe(false);
      expect(state.rangeOverflow).toBe(true);

      // expect: `validationMessage` is non-empty (observed: 'Value must be less than or equal to 120.').
      expect(state.validationMessage.length).toBeGreaterThan(0);
    });

    await test.step("Click 'Submit' and wait briefly.", async () => {
      await expectBlocked();

      // expect: URL stays /large_form and 'Form Submitted' is not visible; age is among `#large-form :invalid`.
      expect(
        await page
          .locator('#large-form :invalid')
          .evaluateAll((elements) =>
            elements.includes(document.querySelector('input[name="age"]')!),
          ),
      ).toBe(true);
    });

    await test.step("Fill age with '-1'.", async () => {
      await age.fill('-1');

      // expect: `validity.valid` is false and `validity.rangeUnderflow` is true.
      state = await ageState();
      expect(state.valid).toBe(false);
      expect(state.rangeUnderflow).toBe(true);

      // expect: Clicking 'Submit' does not navigate away from /large_form.
      await expectBlocked();
    });

    await test.step("Fill age with '12.5'.", async () => {
      await age.fill('12.5');

      // expect: `validity.valid` is false and `validity.stepMismatch` is true (default step is 1).
      state = await ageState();
      expect(state.valid).toBe(false);
      expect(state.stepMismatch).toBe(true);

      // expect: Clicking 'Submit' is blocked (URL stays /large_form).
      await expectBlocked();
    });

    await test.step("Clear age, click it and type 'abc' with the keyboard.", async () => {
      await age.fill('');
      await age.click();
      await page.keyboard.type('abc');

      // expect: Input value stays empty because the number input rejects non-numeric characters.
      await expect(age).toHaveValue('');
    });

    await test.step("Fill age with '30' and click 'Submit'.", async () => {
      await age.fill('30');

      // expect: Validity becomes true and response page shows 'Form Submitted' with row `age` -> '30'.
      state = await ageState();
      expect(state.value).toBe('30');
      expect(state.valid).toBe(true);
      await Promise.all([
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        submit.click(),
      ]);
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();
      const rows = await page.locator('#submitted-data tbody tr').evaluateAll((tableRows) =>
        Object.fromEntries(
          tableRows.map((row) => {
            const cells = row.querySelectorAll('td');
            return [cells[0]?.textContent ?? '', cells[1]?.textContent ?? ''];
          }),
        ),
      );
      expect(rows.age).toBe('30');
    });
  });
});
