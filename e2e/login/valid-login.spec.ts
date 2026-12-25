// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { validUser } from '../../data/users';

test.describe('Login form behavior', () => {
  test('@smoke Successful login redirects to the Secure Area', async ({
    loginPage,
    securePage,
  }) => {
    await loginPage.goto();

    // expect: #username and #password are empty.
    await expect(loginPage.usernameInput).toHaveValue('');
    await expect(loginPage.passwordInput).toHaveValue('');

    await loginPage.login(validUser);

    // expect: URL becomes /secure.
    await expect(loginPage.page).toHaveURL('/secure');

    // expect: #flash is visible, has class 'flash success' and contains 'You logged into a secure area!'.
    await expect(securePage.flash).toBeVisible();
    await expect(securePage.flash).toHaveClass(/flash success/);
    await expect(securePage.flash).toContainText('You logged into a secure area!');

    // expect: Heading level 2 contains 'Secure Area' and the subheader reads 'Welcome to the Secure Area. When you are done click logout below.'.
    await expect(securePage.heading).toContainText('Secure Area');
    await expect(loginPage.page.getByRole('heading', { level: 4 })).toHaveText(
      'Welcome to the Secure Area. When you are done click logout below.',
    );

    // expect: A paragraph 'Logged in as tomsmith' is visible and span#username has text 'tomsmith'.
    await expect(
      loginPage.page.locator('p').filter({ hasText: 'Logged in as tomsmith' }),
    ).toBeVisible();
    await expect(securePage.usernameLabel).toHaveText('tomsmith');

    // expect: A link 'Logout' with href '/logout' and class 'button secondary radius' is visible.
    await expect(securePage.logoutLink).toBeVisible();
    await expect(securePage.logoutLink).toHaveAttribute('href', '/logout');
    await expect(securePage.logoutLink).toHaveAttribute('class', 'button secondary radius');
  });
});
