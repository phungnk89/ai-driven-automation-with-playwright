// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { validUser } from '../../data/users';

test.describe('Login form behavior', () => {
  test('Enter key submits the form and flash messages are single-use', async ({
    loginPage,
    securePage,
  }) => {
    await loginPage.goto();
    await loginPage.fillCredentials(validUser);

    // expect: #password is of type 'password' and has value 'SuperSecretPassword!'.
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordInput).toHaveValue(validUser.password);

    await test.step('Focus #password and press Enter.', async () => {
      await loginPage.submitWithKeyboard();

      // expect: URL becomes /secure.
      await expect(loginPage.page).toHaveURL('/secure');

      // expect: #flash contains 'You logged into a secure area!' and has class 'flash success'.
      await expect(securePage.flash).toContainText('You logged into a secure area!');
      await expect(securePage.flash).toHaveClass(/flash success/);
    });

    await test.step('Reload the /secure page.', async () => {
      await loginPage.page.reload();

      // expect: URL remains /secure.
      await expect(loginPage.page).toHaveURL('/secure');

      // expect: span#username still has text 'tomsmith' and heading 'Secure Area' is visible.
      await expect(securePage.usernameLabel).toHaveText('tomsmith');
      await expect(securePage.heading).toBeVisible();

      // expect: #flash is no longer present.
      await expect(securePage.flash).toHaveCount(0);
    });
  });
});
