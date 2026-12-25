// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Forgot Password form', () => {
  test('Empty email is accepted and shows the confirmation page', async ({ page }) => {
    await test.step('Navigate to /forgot_password and leave #email empty.', async () => {
      await page.goto('/forgot_password');
      const email = page.locator('#email');

      // expect: #email value is '' and #email validity.valid is true (no required constraint).
      await expect(email).toHaveValue('');
      const validity = await email.evaluate((el) => {
        const input = el as HTMLInputElement;
        return { valid: input.validity.valid, valueMissing: input.validity.valueMissing };
      });
      expect(validity.valid).toBe(true);
      expect(validity.valueMissing).toBe(false);
    });

    await test.step("Click the 'Retrieve password' button without entering anything.", async () => {
      await page.locator('#form_submit').click();

      // expect: The browser does not block submission and URL becomes https://the-internet.herokuapp.com/email_sent.
      await expect(page).toHaveURL('/email_sent');

      // expect: #content shows exactly "Your e-mail's been sent!".
      await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");

      // expect: No heading and no input elements are present on the page.
      await expect(page.locator('h1, h2, h3, h4, h5, h6')).toHaveCount(0);
      await expect(page.locator('input')).toHaveCount(0);
    });
  });
});
