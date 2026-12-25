// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Forgot Password form', () => {
  test('Malformed, whitespace and special-character values are all accepted', async ({ page }) => {
    const email = page.locator('#email');
    const submit = page.locator('#form_submit');

    await test.step("Navigate to /forgot_password and fill #email with 'not-an-email'.", async () => {
      await page.goto('/forgot_password');
      await email.fill('not-an-email');

      // expect: #email input value is 'not-an-email'.
      await expect(email).toHaveValue('not-an-email');

      // expect: #email validity is valid (validity.typeMismatch is false and validationMessage is empty because the field is type='text').
      const validity = await email.evaluate((el) => {
        const input = el as HTMLInputElement;
        return {
          valid: input.validity.valid,
          typeMismatch: input.validity.typeMismatch,
          validationMessage: input.validationMessage,
        };
      });
      expect(validity.valid).toBe(true);
      expect(validity.typeMismatch).toBe(false);
      expect(validity.validationMessage).toBe('');
    });

    await test.step("Click 'Retrieve password'.", async () => {
      await submit.click();

      // expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".
      await expect(page).toHaveURL('/email_sent');
      await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
    });

    await test.step("Navigate back to /forgot_password, fill #email with three spaces (' ') and click 'Retrieve password'.", async () => {
      await page.goto('/forgot_password');
      await email.fill('   ');
      await expect(email).toHaveValue('   ');
      await submit.click();

      // expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".
      await expect(page).toHaveURL('/email_sent');
      await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
    });

    await test.step("Navigate back to /forgot_password, fill #email with 'a+b@example.co.uk' and click 'Retrieve password'.", async () => {
      await page.goto('/forgot_password');
      await email.fill('a+b@example.co.uk');
      await expect(email).toHaveValue('a+b@example.co.uk');
      await submit.click();

      // expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".
      await expect(page).toHaveURL('/email_sent');
      await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
    });
  });
});
