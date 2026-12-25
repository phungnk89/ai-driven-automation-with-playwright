// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Empty credentials are rejected', async ({ openPage }) => {
    await test.step("In a fresh browser context with httpCredentials username '' and password '', navigate to https://the-internet.herokua...", async () => {
      const { page: emptyCredentialsPage } = await openPage({
        httpCredentials: { username: '', password: '' },
      });
      const emptyCredentialsResponse = await emptyCredentialsPage.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(emptyCredentialsResponse).not.toBeNull();
      expect(emptyCredentialsResponse!.status()).toBe(401);

      // expect: Heading 'Digest Auth' is not present, the congratulations text is not present, and the page body is empty.
      await expect(emptyCredentialsPage.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(
        0,
      );
      await expect(
        emptyCredentialsPage.getByText('Congratulations! You must have the proper credentials.'),
      ).toHaveCount(0);
      await expect(emptyCredentialsPage.locator('body')).toBeEmpty();
    });

    await test.step("In a new fresh browser context with httpCredentials username 'admin' and password '', navigate to https://the-interne...", async () => {
      const { page: emptyPasswordPage } = await openPage({
        httpCredentials: { username: 'admin', password: '' },
      });
      const emptyPasswordResponse = await emptyPasswordPage.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(emptyPasswordResponse).not.toBeNull();
      expect(emptyPasswordResponse!.status()).toBe(401);

      // expect: Heading 'Digest Auth' is not present, the congratulations text is not present, and the page body is empty.
      await expect(emptyPasswordPage.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(0);
      await expect(
        emptyPasswordPage.getByText('Congratulations! You must have the proper credentials.'),
      ).toHaveCount(0);
      await expect(emptyPasswordPage.locator('body')).toBeEmpty();
    });
  });
});
