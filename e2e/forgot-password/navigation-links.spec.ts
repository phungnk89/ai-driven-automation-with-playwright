// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Forgot Password form', () => {
  test('Home link navigates to the examples index', async ({ page }) => {
    let homeLink: import('@playwright/test').Locator;

    await test.step('Navigate to /forgot_password.', async () => {
      await page.goto('/forgot_password');

      // expect: The home link (a.home-link) has href '/' and aria-label 'The Internet: home'.
      homeLink = page.locator('a.home-link');
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');
    });

    await test.step('Click the home link and wait for navigation.', async () => {
      await homeLink.click();

      // expect: URL becomes https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: A link named 'Forgot Password' is visible and points to /forgot_password.
      const forgotLink = page.getByRole('link', { name: 'Forgot Password', exact: true });
      await expect(forgotLink).toBeVisible();
      await expect(forgotLink).toHaveAttribute('href', '/forgot_password');
    });

    await test.step('Go back to the previous page.', async () => {
      await page.goBack();

      // expect: URL returns to https://the-internet.herokuapp.com/forgot_password.
      await expect(page).toHaveURL('/forgot_password');

      // expect: Heading 'Forgot Password' is visible.
      await expect(page.getByRole('heading', { name: 'Forgot Password', level: 2 })).toBeVisible();
    });
  });
});
