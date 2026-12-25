// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Reload and navigation preserve authenticated access', async ({ page }) => {
    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/b...', async () => {
      const initialResponse = await page.goto('/basic_auth');
      expect(initialResponse).not.toBeNull();
      expect(initialResponse!.status()).toBe(200);

      const reloadResponse = await page.reload();

      // expect: The reload response status is 200.
      expect(reloadResponse).not.toBeNull();
      expect(reloadResponse!.status()).toBe(200);

      // expect: The page URL remains https://the-internet.herokuapp.com/basic_auth and the page title is 'The Internet'.
      await expect(page).toHaveURL('/basic_auth');
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'Basic Auth' and the congratulations text remain visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step("Click the 'The Internet: home' link.", async () => {
      await page.getByRole('link', { name: 'The Internet: home' }).click();

      // expect: The page URL is https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: Heading level 1 'Welcome to the-internet' is visible and the page title is 'The Internet'.
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();
      await expect(page).toHaveTitle('The Internet');
    });

    await test.step('Go back in browser history (page.goBack()) and capture the response.', async () => {
      const backResponse = await page.goBack();

      // expect: The response status is 200 and the page URL is https://the-internet.herokuapp.com/basic_auth.
      expect(backResponse).not.toBeNull();
      expect(backResponse!.status()).toBe(200);
      await expect(page).toHaveURL('/basic_auth');

      // expect: Heading 'Basic Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Go forward in browser history (page.goForward()).', async () => {
      await page.goForward();

      // expect: The page URL is https://the-internet.herokuapp.com/ and heading 'Welcome to the-internet' is visible.
      await expect(page).toHaveURL('/');
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();
    });

    await test.step('Navigate directly to https://the-internet.herokuapp.com/basic_auth again and capture the response.', async () => {
      const finalResponse = await page.goto('/basic_auth');

      // expect: The navigation response status is 200.
      expect(finalResponse).not.toBeNull();
      expect(finalResponse!.status()).toBe(200);

      // expect: Heading 'Basic Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
