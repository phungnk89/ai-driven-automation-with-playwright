// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Valid digest credentials open the success page', async ({ page }) => {
    // 1. In a fresh browser context with httpCredentials username 'admin' and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    const response = await page.goto('/digest_auth');

    // expect: The navigation response status is 200 and its content-type header is text/html;charset=utf-8.
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(200);
    expect(response!.headers()['content-type']).toBe('text/html;charset=utf-8');

    // expect: The page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
    await expect(page).toHaveURL('/digest_auth');
    await expect(page).toHaveTitle('The Internet');

    // expect: Heading level 3 'Digest Auth' is visible.
    await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();

    // expect: The paragraph 'Congratulations! You must have the proper credentials.' is visible inside #content.
    await expect(page.locator('#content').getByText(CONGRATULATIONS)).toBeVisible();

    // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
    await expect(page.locator('#page-footer')).toContainText(
      'Powered by Elemental Selenium and Sauce Labs',
    );
  });
});
