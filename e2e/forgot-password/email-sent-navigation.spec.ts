// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Forgot Password form', () => {
  test('Confirmation page is directly addressable and Back restores the form', async ({ page }) => {
    await test.step('Navigate directly to https://the-internet.herokuapp.com/email_sent.', async () => {
      await page.goto('/email_sent');

      // expect: URL ends with /email_sent.
      await expect(page).toHaveURL(/\/email_sent$/);

      // expect: #content shows exactly "Your e-mail's been sent!" with no heading, form or inputs.
      await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
      await expect(page.locator('h1, h2, h3, h4, h5, h6')).toHaveCount(0);
      await expect(page.locator('form, input, textarea, select')).toHaveCount(0);

      // expect: #flash-messages is empty.
      await expect(page.locator('#flash-messages')).toHaveText('');
      await expect(page.locator('#flash')).toHaveCount(0);
    });

    await test.step("Navigate to /forgot_password, fill #email with 'enter@example.com' and click 'Retrieve password'.", async () => {
      await page.goto('/forgot_password');
      await page.locator('#email').fill('enter@example.com');
      await page.locator('#form_submit').click();

      // expect: URL becomes https://the-internet.herokuapp.com/email_sent and the confirmation message is visible.
      await expect(page).toHaveURL('/email_sent');
      await expect(page.getByText("Your e-mail's been sent!")).toBeVisible();
    });

    await test.step('Use browser Back (page.goBack()).', async () => {
      await page.goBack();

      // expect: URL returns to https://the-internet.herokuapp.com/forgot_password.
      await expect(page).toHaveURL('/forgot_password');

      // expect: Heading 'Forgot Password', #email and the 'Retrieve password' button are visible again.
      await expect(page.getByRole('heading', { name: 'Forgot Password', level: 2 })).toBeVisible();
      await expect(page.locator('#email')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Retrieve password' })).toBeVisible();

      // expect: In Chromium, #email retains the previously typed value 'enter@example.com' (form value restoration on history navigation).
      await expect(page.locator('#email')).toHaveValue('enter@example.com');
    });
  });
});
