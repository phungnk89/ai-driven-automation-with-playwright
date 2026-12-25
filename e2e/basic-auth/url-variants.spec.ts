// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';
import { fullUrl } from '../../data/urls';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test('Path variants and URL-embedded credentials render the protected page', async ({
    openPage,
  }) => {
    let page: import('@playwright/test').Page;

    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/b...', async () => {
      ({ page } = await openPage({ httpCredentials: httpAuth }));
      const queryResponse = await page.goto('/basic_auth?foo=bar');

      // expect: The navigation response status is 200 and the page title is 'The Internet'.
      expect(queryResponse).not.toBeNull();
      expect(queryResponse!.status()).toBe(200);
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'Basic Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/basic_auth/ (trailing slash) and capture the navigation response.', async () => {
      const trailingSlashResponse = await page.goto('/basic_auth/');

      // expect: The navigation response status is 200 and the page URL ends with '/basic_auth/'.
      expect(trailingSlashResponse).not.toBeNull();
      expect(trailingSlashResponse!.status()).toBe(200);
      expect(page.url().endsWith('/basic_auth/')).toBe(true);

      // expect: Heading 'Basic Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('In a new fresh browser context with no httpCredentials, navigate to https://admin:admin@the-internet.herokuapp.com/ba...', async () => {
      const { page: userinfoPage } = await openPage();
      const userinfoResponse = await userinfoPage.goto(
        fullUrl('/basic_auth').replace('://', '://admin:admin@'),
      );

      // expect: The navigation response status is 200.
      expect(userinfoResponse).not.toBeNull();
      expect(userinfoResponse!.status()).toBe(200);

      // expect: page.url() still contains the 'admin:admin@' userinfo and the path '/basic_auth'.
      expect(userinfoPage.url()).toContain('admin:admin@');
      expect(userinfoPage.url()).toContain('/basic_auth');

      // expect: Heading 'Basic Auth' and the congratulations text are visible.
      await expect(
        userinfoPage.getByRole('heading', { level: 3, name: 'Basic Auth' }),
      ).toBeVisible();
      await expect(userinfoPage.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
