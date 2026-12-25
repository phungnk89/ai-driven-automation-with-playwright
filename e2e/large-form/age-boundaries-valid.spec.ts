// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Validation and boundaries', () => {
  test('Age boundaries 0 and 120 are accepted', async ({ page }) => {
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
        };
      });
    const submittedAge = async () => {
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();
      const rows = await page.locator('#submitted-data tbody tr').evaluateAll((tableRows) =>
        Object.fromEntries(
          tableRows.map((row) => {
            const cells = row.querySelectorAll('td');
            return [cells[0]?.textContent ?? '', cells[1]?.textContent ?? ''];
          }),
        ),
      );
      return rows.age;
    };

    let state: { value: string; valid: boolean; rangeUnderflow: boolean; rangeOverflow: boolean };

    await test.step('Navigate to /large_form and fill `input[name="age"]` with \'0\'.', async () => {
      await page.goto('/large_form');
      await age.fill('0');

      // expect: Input value is '0' and validity.valid is true (no rangeUnderflow).
      state = await ageState();
      expect(state.value).toBe('0');
      expect(state.valid).toBe(true);
      expect(state.rangeUnderflow).toBe(false);
    });

    await test.step("Click 'Submit' and wait for the response page.", async () => {
      await Promise.all([
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        submit.click(),
      ]);

      // expect: Heading 'Form Submitted' is visible with row `age` -> '0'.
      expect(await submittedAge()).toBe('0');
    });

    await test.step("Navigate fresh to /large_form and fill age with '120'.", async () => {
      await page.goto('/large_form');
      await age.fill('120');

      // expect: Input value is '120' and validity.valid is true (no rangeOverflow).
      state = await ageState();
      expect(state.value).toBe('120');
      expect(state.valid).toBe(true);
      expect(state.rangeOverflow).toBe(false);
    });

    await test.step("Click 'Submit' and wait for the response page.", async () => {
      await Promise.all([
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        submit.click(),
      ]);

      // expect: Heading 'Form Submitted' is visible with row `age` -> '120'.
      expect(await submittedAge()).toBe('120');
    });
  });
});
