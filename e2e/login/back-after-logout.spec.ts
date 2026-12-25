// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { validUser } from '../../data/users';

test.describe('Secure area and session handling', () => {
  test('Browser Back after logout does not restore the Secure Area', async ({
    loginPage,
    securePage,
    context,
  }) => {
    await test.step("Log in from /login with 'tomsmith' / 'SuperSecretPassword!' and confirm the Secure Area is shown.", async () => {
      await loginPage.goto();
      await loginPage.login(validUser);

      // expect: URL ends with /secure and span#username shows 'tomsmith'.
      await expect(loginPage.page).toHaveURL(/\/secure$/);
      await expect(securePage.usernameLabel).toHaveText('tomsmith');
    });

    await test.step("Click the 'Logout' link and wait for the login page.", async () => {
      await securePage.logout();

      // expect: URL ends with /login and #flash contains 'You logged out of the secure area!'.
      await expect(loginPage.page).toHaveURL(/\/login$/);
      await expect(loginPage.flash).toContainText('You logged out of the secure area!');
    });

    await test.step('Use the browser Back button (page.goBack()).', async () => {
      // Prevent Chromium from serving the previous /secure document from its HTTP cache so the request reaches the server.
      const cdp = await context.newCDPSession(loginPage.page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await loginPage.page.goBack();

      // expect: URL is /login (not /secure).
      await expect(loginPage.page).toHaveURL('/login');

      // expect: Heading 'Login Page' is visible, no Logout link is present and no 'Secure Area' heading is shown.
      await expect(
        loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
      ).toBeVisible();
      await expect(securePage.logoutLink).toHaveCount(0);
      await expect(securePage.heading).toHaveCount(0);

      // expect: #flash contains 'You must login to view the secure area!' (the protected page redirects back to /login).
      await expect(loginPage.flash).toContainText('You must login to view the secure area!');
    });
  });
});
