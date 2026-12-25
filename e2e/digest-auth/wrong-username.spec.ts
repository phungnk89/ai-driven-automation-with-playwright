// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuthWrongUsername } from '../../data/users';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test.use({ httpCredentials: httpAuthWrongUsername });

  test('Wrong username is rejected', async ({ page }) => {
    // 1. In a fresh browser context with httpCredentials username 'wrong' and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    const response = await page.goto('/digest_auth');

    // expect: The navigation response status is 401.
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(401);

    // expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
    await expect(page).toHaveURL('/digest_auth');

    // expect: The page title is empty and the page body is empty.
    await expect(page).toHaveTitle('');
    await expect(page.locator('body')).toBeEmpty();

    // expect: Heading 'Digest Auth' is not present and the congratulations text is not present.
    await expect(page.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(0);
    await expect(
      page.getByText('Congratulations! You must have the proper credentials.'),
    ).toHaveCount(0);
  });
});
