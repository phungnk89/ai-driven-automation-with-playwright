// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Credential Lifecycle, Caching, and Isolation', () => {
  test.use({ httpCredentials: httpAuth });

  test('Successful digest credentials are cached per origin in the browser context', async ({
    context,
    page,
    openPage,
  }) => {
    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
      const response = await page.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Call context.setHTTPCredentials(null), then navigate to https://the-internet.herokuapp.com/digest_auth again and capt...', async () => {
      await context.setHTTPCredentials(null);
      const afterClearingResponse = await page.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(afterClearingResponse).not.toBeNull();
      expect(afterClearingResponse!.status()).toBe(200);

      // expect: Heading 'Digest Auth' and the congratulations text remain visible (the browser context has cached the successful credentials for this origin).
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('In a new fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.c...', async () => {
      const { context: secondContext, page: secondPage } = await openPage({
        httpCredentials: httpAuth,
      });
      const firstNavigationResponse = await secondPage.goto('/digest_auth');

      // expect: The first navigation returns 200 with heading 'Digest Auth' and the congratulations text visible.
      expect(firstNavigationResponse).not.toBeNull();
      expect(firstNavigationResponse!.status()).toBe(200);
      await expect(
        secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
      ).toBeVisible();
      await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();

      await secondContext.setHTTPCredentials({
        username: 'admin',
        password: 'wrong',
      });
      const changedCredentialsResponse = await secondPage.goto('/digest_auth');

      // expect: The navigation after changing credentials still returns 200 with heading 'Digest Auth' and the congratulations text visible (changing credentials after a successful authentication has no effect for the already authenticated origin in this context).
      expect(changedCredentialsResponse).not.toBeNull();
      expect(changedCredentialsResponse!.status()).toBe(200);
      await expect(
        secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
      ).toBeVisible();
      await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
