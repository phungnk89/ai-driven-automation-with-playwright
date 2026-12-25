// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Browser history back and forward preserve authentication', async ({ page }) => {
    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
      const response = await page.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);

      // expect: Heading 'Digest Auth' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
    });

    await test.step("Click the 'The Internet: home' link.", async () => {
      await page.getByRole('link', { name: 'The Internet: home' }).click();

      // expect: The page URL is https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: Heading 'Welcome to the-internet' is visible.
      await expect(page.getByRole('heading', { name: 'Welcome to the-internet' })).toBeVisible();
    });

    await test.step('Go back in browser history (page.goBack()) and capture the response.', async () => {
      const backResponse = await page.goBack();

      // expect: The response status is 200.
      expect(backResponse).not.toBeNull();
      expect(backResponse!.status()).toBe(200);

      // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
      await expect(page).toHaveURL('/digest_auth');

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Go forward in browser history (page.goForward()) and capture the response.', async () => {
      const forwardResponse = await page.goForward();

      // expect: The response status is 200.
      expect(forwardResponse).not.toBeNull();
      expect(forwardResponse!.status()).toBe(200);

      // expect: The page URL is https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: Heading 'Welcome to the-internet' is visible.
      await expect(page.getByRole('heading', { name: 'Welcome to the-internet' })).toBeVisible();
    });
  });
});
