// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { validUser } from '../../data/users';

test.describe('Secure area and session handling', () => {
  test('@smoke Logout ends the session and shows a success message', async ({
    loginPage,
    securePage,
  }) => {
    await test.step('Log in on /login', async () => {
      await loginPage.goto();
      await loginPage.login(validUser);
      await expect(loginPage.page).toHaveURL(/\/secure$/);
      await expect(securePage.logoutLink).toBeVisible();
    });

    await test.step('Click the Logout link', async () => {
      await securePage.logout();
      await expect(loginPage.page).toHaveURL('/login');
      await expect(loginPage.flash).toHaveClass(/flash success/);
      await expect(loginPage.flash).toContainText('You logged out of the secure area!');
      await expect(
        loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
      ).toBeVisible();
      await expect(loginPage.usernameInput).toHaveValue('');
      await expect(loginPage.passwordInput).toHaveValue('');
    });

    await test.step('Visit /secure while logged out', async () => {
      await securePage.goto();
      await expect(loginPage.page).toHaveURL('/login');
      await expect(loginPage.flash).toHaveClass(/flash error/);
      await expect(loginPage.flash).toContainText('You must login to view the secure area!');
    });

    await test.step('Visit /logout while logged out', async () => {
      await loginPage.page.goto('/logout');
      await expect(loginPage.page).toHaveURL('/login');
      await expect(loginPage.flash).toHaveClass(/flash success/);
      await expect(loginPage.flash).toContainText('You logged out of the secure area!');
    });
  });
});
