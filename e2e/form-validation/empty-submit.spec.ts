// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side validation', () => {
  test('Empty submit is blocked by native validation at the first required field', async ({
    page,
  }) => {
    let submit: import('@playwright/test').Locator;

    await test.step("Navigate to /form_validation and click 'Create account' with every field empty.", async () => {
      await page.goto('/form_validation');
      submit = page.getByRole('button', { name: 'Create account' });
      await submit.click();

      // expect: URL remains https://the-internet.herokuapp.com/form_validation.
      await expect(page).toHaveURL('/form_validation');

      // expect: document.activeElement is #username.
      await expect(page.locator('#username')).toBeFocused();

      // expect: #signup :invalid matches exactly username, email, password and terms.
      expect(
        await page.locator('#signup :invalid').evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(['username', 'email', 'password', 'terms']);

      // expect: #username, #email and #password validationMessage is 'Please fill out this field.' and #terms validationMessage is 'Please check this box if you want to proceed.'.
      for (const id of ['username', 'email', 'password']) {
        expect(
          await page.locator('#' + id).evaluate((el) => (el as HTMLInputElement).validationMessage),
        ).toBe('Please fill out this field.');
      }
      expect(
        await page.locator('#terms').evaluate((el) => (el as HTMLInputElement).validationMessage),
      ).toBe('Please check this box if you want to proceed.');

      // expect: #age and #website are valid (optional).
      const validity = await page.evaluate(() => {
        const age = document.querySelector('#age') as HTMLInputElement;
        const website = document.querySelector('#website') as HTMLInputElement;
        return { age: age.validity.valid, website: website.validity.valid };
      });
      expect(validity.age).toBe(true);
      expect(validity.website).toBe(true);
    });

    await test.step('Inspect the result and error areas.', async () => {
      // expect: #result remains empty (the submit handler never ran).
      await expect(page.locator('#result')).toHaveText('');

      // expect: All .field-error spans remain empty with display 'none'.
      const errors = await page.locator('.field-error').evaluateAll((els) =>
        els.map((el) => ({
          text: el.textContent?.trim(),
          display: getComputedStyle(el).display,
        })),
      );
      expect(errors).toHaveLength(6);
      for (const error of errors) {
        expect(error.text).toBe('');
        expect(error.display).toBe('none');
      }

      // expect: No input has aria-invalid and the 'Create account' button remains enabled.
      await expect(page.locator('[aria-invalid]')).toHaveCount(0);
      await expect(submit).toBeEnabled();
    });
  });
});
