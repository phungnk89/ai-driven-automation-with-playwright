// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Forgot Password form', () => {
  test('Pressing Enter in the email field submits the form', async ({ page }) => {
    let email: import('@playwright/test').Locator;

    await test.step("Navigate to /forgot_password and fill #email with 'enter@example.com'.", async () => {
      await page.goto('/forgot_password');
      email = page.locator('#email');
      await email.fill('enter@example.com');

      // expect: #email value is 'enter@example.com'.
      await expect(email).toHaveValue('enter@example.com');
    });

    await test.step('Focus #email and press Enter.', async () => {
      await email.focus();
      await expect(email).toBeFocused();
      await page.keyboard.press('Enter');

      // expect: URL becomes https://the-internet.herokuapp.com/email_sent.
      await expect(page).toHaveURL('/email_sent');

      // expect: #content shows exactly "Your e-mail's been sent!".
      await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
    });
  });
});
