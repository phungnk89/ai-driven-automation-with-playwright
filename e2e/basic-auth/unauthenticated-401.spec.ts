// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Direct navigation without credentials returns 401 and shows no protected content', async ({
    openPage,
  }) => {
    let page: import('@playwright/test').Page;

    await test.step('In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and cap...', async () => {
      ({ page } = await openPage());
      const response = await page.goto('/basic_auth');

      // expect: The navigation response status is 401.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(401);

      // expect: The page URL remains https://the-internet.herokuapp.com/basic_auth and the page title is empty.
      await expect(page).toHaveURL('/basic_auth');
      await expect(page).toHaveTitle('');

      // expect: The page body text is 'Not authorized'.
      await expect(page.locator('body')).toHaveText('Not authorized');

      // expect: Heading 'Basic Auth' and the text 'Congratulations! You must have the proper credentials.' are not present.
      await expect(page.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
      await expect(page.getByText(CONGRATULATIONS)).toHaveCount(0);
    });

    await test.step('Reload the page and capture the reload response.', async () => {
      const reloadResponse = await page.reload();

      // expect: The reload response status is 401.
      expect(reloadResponse).not.toBeNull();
      expect(reloadResponse!.status()).toBe(401);

      // expect: The page body text is still 'Not authorized' and no protected content is rendered.
      await expect(page.locator('body')).toHaveText('Not authorized');
      await expect(page.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
      await expect(page.getByText(CONGRATULATIONS)).toHaveCount(0);
    });
  });
});
