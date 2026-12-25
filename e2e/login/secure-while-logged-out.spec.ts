// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Secure area and session handling', () => {
  test('Direct navigation to /secure while logged out redirects with an error', async ({
    loginPage,
    securePage,
  }) => {
    await test.step('Without logging in, navigate to /secure.', async () => {
      await securePage.goto();

      // expect: URL becomes /login.
      await expect(loginPage.page).toHaveURL('/login');

      // expect: The Login Page heading and form are visible.
      await expect(
        loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
      ).toBeVisible();
      await expect(loginPage.form).toBeVisible();
    });

    await test.step('Inspect the flash message on the redirected login page.', async () => {
      // expect: #flash has class 'flash error' and contains 'You must login to view the secure area!'.
      await expect(loginPage.flash).toBeVisible();
      await expect(loginPage.flash).toHaveClass(/flash error/);
      await expect(loginPage.flash).toContainText('You must login to view the secure area!');

      // expect: No 'Secure Area' heading, no span#username and no Logout link are present.
      await expect(securePage.heading).toHaveCount(0);
      await expect(securePage.usernameLabel).toHaveCount(0);
      await expect(securePage.logoutLink).toHaveCount(0);
    });
  });
});
