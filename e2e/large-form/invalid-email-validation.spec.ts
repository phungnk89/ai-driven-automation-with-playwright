// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Validation and boundaries', () => {
  test('Invalid email blocks submission until corrected', async ({ page }) => {
    const email = page.locator('input[name="email"]');
    const submit = page.locator('#submit');
    const emailState = () =>
      email.evaluate((element) => {
        const input = element as HTMLInputElement;
        return {
          valid: input.validity.valid,
          typeMismatch: input.validity.typeMismatch,
          validationMessage: input.validationMessage,
        };
      });
    const submittedRows = () =>
      page.locator('#submitted-data tbody tr').evaluateAll((tableRows) =>
        Object.fromEntries(
          tableRows.map((row) => {
            const cells = row.querySelectorAll('td');
            return [cells[0]?.textContent ?? '', cells[1]?.textContent ?? ''];
          }),
        ),
      );

    let state: { valid: boolean; typeMismatch: boolean; validationMessage: string };

    await test.step('Navigate to /large_form and fill `input[name="email"]` with \'not-an-email\'.', async () => {
      await page.goto('/large_form');
      await email.fill('not-an-email');

      // expect: Input validity is invalid: `validity.valid` is false and `validity.typeMismatch` is true.
      state = await emailState();
      expect(state.valid).toBe(false);
      expect(state.typeMismatch).toBe(true);

      // expect: `validationMessage` is non-empty and mentions '@'.
      expect(state.validationMessage.length).toBeGreaterThan(0);
      expect(state.validationMessage).toContain('@');
    });

    await test.step("Click 'Submit' and wait briefly.", async () => {
      await submit.click();

      // expect: URL stays https://the-internet.herokuapp.com/large_form.
      await expect(page).toHaveURL('/large_form');

      // expect: Heading 'Form Submitted' is not visible.
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toHaveCount(0);

      // expect: Email input still contains 'not-an-email' and `#large-form` is still displayed.
      await expect(email).toHaveValue('not-an-email');
      await expect(page.locator('#large-form')).toBeVisible();

      // expect: The email input is among the form's `:invalid` controls.
      expect(
        await page
          .locator('#large-form :invalid')
          .evaluateAll((elements) =>
            elements.includes(document.querySelector('input[name="email"]')!),
          ),
      ).toBe(true);
      await expect(page.locator('#large-form input[name="email"]:invalid')).toHaveCount(1);
    });

    await test.step("Replace email with 'ada@example.com' and click 'Submit'.", async () => {
      await email.fill('ada@example.com');

      // expect: Email input becomes valid (`validity.valid` is true).
      state = await emailState();
      expect(state.valid).toBe(true);

      // expect: Response page shows 'Form Submitted' with row `email` -> 'ada@example.com'.
      await Promise.all([
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        submit.click(),
      ]);
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();
      expect((await submittedRows()).email).toBe('ada@example.com');
    });

    await test.step("Navigate fresh to /large_form, fill email with 'a@b' (minimal valid address) and submit.", async () => {
      await page.goto('/large_form');
      await email.fill('a@b');

      // expect: Email validity is true and submission succeeds.
      state = await emailState();
      expect(state.valid).toBe(true);
      await Promise.all([
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        submit.click(),
      ]);
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();

      // expect: Response table row `email` shows 'a@b'.
      expect((await submittedRows()).email).toBe('a@b');
    });
  });
});
