// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuthWrong } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Wrong, empty, and case-mismatched credentials are rejected', async ({ openPage }) => {
    // 1. In a fresh browser context with httpCredentials username 'admin' and password 'wrong', navigate to https://the-internet.herokuapp.com/basic_auth and capture the navigation response.
    const { page: wrongPage } = await openPage({ httpCredentials: httpAuthWrong });
    const wrongResponse = await wrongPage.goto('/basic_auth');

    // expect: The navigation response status is 401.
    expect(wrongResponse).not.toBeNull();
    expect(wrongResponse!.status()).toBe(401);

    // expect: The page body text is 'Not authorized' and the page title is empty.
    await expect(wrongPage.locator('body')).toHaveText('Not authorized');
    await expect(wrongPage).toHaveTitle('');

    // expect: Heading 'Basic Auth' and the congratulations text are not present.
    await expect(wrongPage.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
    await expect(wrongPage.getByText(CONGRATULATIONS)).toHaveCount(0);

    // 2. In separate fresh browser contexts, navigate to https://the-internet.herokuapp.com/basic_auth with credentials 'wrong'/'admin', ''/'', 'admin'/'' (empty password), 'Admin'/'admin', 'admin'/'Admin', 'admin '/'admin' (trailing space), and 'admin'/'admin ' (trailing space).
    const credentialVariants = [
      { username: 'wrong', password: 'admin' },
      { username: '', password: '' },
      { username: 'admin', password: '' },
      { username: 'Admin', password: 'admin' },
      { username: 'admin', password: 'Admin' },
      { username: 'admin ', password: 'admin' },
      { username: 'admin', password: 'admin ' },
    ];

    for (const credentials of credentialVariants) {
      const { page } = await openPage({ httpCredentials: credentials });
      const response = await page.goto('/basic_auth');

      // expect: Every configuration returns a navigation response with status 401.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(401);

      // expect: In every case the page body text is 'Not authorized' and heading 'Basic Auth' is never rendered.
      await expect(page.locator('body')).toHaveText('Not authorized');
      await expect(page.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
    }

    // 3. In a fresh browser context with credentials 'admin'/'wrong', navigate to https://the-internet.herokuapp.com/basic_auth/ (trailing slash) and capture the navigation response.
    const { page: trailingSlashPage } = await openPage({ httpCredentials: httpAuthWrong });
    const trailingSlashResponse = await trailingSlashPage.goto('/basic_auth/');

    // expect: The navigation response status is 401, showing the trailing-slash path is equally protected.
    expect(trailingSlashResponse).not.toBeNull();
    expect(trailingSlashResponse!.status()).toBe(401);

    // expect: Heading 'Basic Auth' is not present.
    await expect(trailingSlashPage.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
  });
});
