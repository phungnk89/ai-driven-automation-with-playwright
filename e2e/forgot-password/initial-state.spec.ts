// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Forgot Password form', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/forgot_password.', async () => {
      await page.goto('/forgot_password');

      // expect: Page title is 'The Internet' and URL ends with /forgot_password.
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL(/\/forgot_password$/);

      // expect: Heading level 2 'Forgot Password' is visible inside #content.
      const content = page.locator('#content');
      const heading = content.getByRole('heading', { name: 'Forgot Password', level: 2 });
      await expect(heading).toBeVisible();
    });

    await test.step('Inspect the form and its field.', async () => {
      const form = page.locator('form#forgot_password');

      // expect: form#forgot_password has action '/forgot_password', method 'post' and name 'forgot_password'.
      await expect(form).toHaveAttribute('action', '/forgot_password');
      await expect(form).toHaveAttribute('method', 'post');
      await expect(form).toHaveAttribute('name', 'forgot_password');

      // expect: Label 'E-mail' is visible and associated with #email via for='email'.
      const label = page.locator('label[for="email"]');
      await expect(label).toBeVisible();
      await expect(label).toHaveText('E-mail');
      await expect(form.getByLabel('E-mail')).toHaveAttribute('id', 'email');

      // expect: #email is visible, enabled, has type 'text', name 'email', an empty value and no required attribute.
      const email = page.locator('#email');
      await expect(email).toBeVisible();
      await expect(email).toBeEnabled();
      await expect(email).toHaveAttribute('type', 'text');
      await expect(email).toHaveAttribute('name', 'email');
      await expect(email).toHaveValue('');
      await expect(email).not.toHaveAttribute('required', /.*/);

      // expect: #form_submit is a visible submit button with text 'Retrieve password'.
      const submit = page.locator('#form_submit');
      await expect(submit).toBeVisible();
      await expect(submit).toHaveAttribute('type', 'submit');
      await expect(submit).toHaveText('Retrieve password');

      // expect: #flash-messages is present with aria-label 'Messages' and contains no flash message (#flash is absent).
      const flashMessages = page.locator('#flash-messages');
      await expect(flashMessages).toBeAttached();
      await expect(flashMessages).toHaveAttribute('aria-label', 'Messages');
      await expect(flashMessages).toHaveText('');
      await expect(page.locator('#flash')).toHaveCount(0);
    });

    await test.step('Inspect the header and footer links.', async () => {
      // expect: 'Skip to content' links to '#content' and the home link has href '/' and aria-label 'The Internet: home'.
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toBeVisible();
      await expect(skipLink).toHaveAttribute('href', '#content');
      const homeLink = page.locator('a.home-link');
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: Footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/) are visible with target '_blank'.
      const elemental = page
        .locator('#page-footer')
        .getByRole('link', { name: 'Elemental Selenium' });
      const sauce = page.locator('#page-footer').getByRole('link', { name: 'Sauce Labs' });
      await expect(elemental).toBeVisible();
      await expect(elemental).toHaveAttribute('href', 'https://elementalselenium.com/');
      await expect(elemental).toHaveAttribute('target', '_blank');
      await expect(sauce).toBeVisible();
      await expect(sauce).toHaveAttribute('href', 'https://saucelabs.com/');
      await expect(sauce).toHaveAttribute('target', '_blank');
    });
  });
});
