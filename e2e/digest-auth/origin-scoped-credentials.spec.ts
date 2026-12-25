// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Credentials scoped to another origin are not sent', async ({ openPage }) => {
    await test.step("In a fresh browser context with httpCredentials array [{ username: 'admin', password: 'admin', origin: 'https://examp...", async () => {
      const { page: otherOriginPage } = await openPage({
        httpCredentials: [{ username: 'admin', password: 'admin', origin: 'https://example.com' }],
      });
      const otherOriginResponse = await otherOriginPage.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(otherOriginResponse).not.toBeNull();
      expect(otherOriginResponse!.status()).toBe(401);

      // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
      await expect(otherOriginPage.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(0);
      await expect(otherOriginPage.getByText(CONGRATULATIONS)).toHaveCount(0);
      await expect(otherOriginPage.locator('body')).toBeEmpty();
    });

    await test.step("In a new fresh browser context with httpCredentials array [{ username: 'admin', password: 'admin', origin: '' }], nav...", async () => {
      const { page: matchingOriginPage } = await openPage({
        httpCredentials: [
          {
            username: 'admin',
            password: 'admin',
            origin: '',
          },
        ],
      });
      const matchingOriginResponse = await matchingOriginPage.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(matchingOriginResponse).not.toBeNull();
      expect(matchingOriginResponse!.status()).toBe(200);

      // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
      await expect(matchingOriginPage).toHaveURL('/digest_auth');

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(
        matchingOriginPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
      ).toBeVisible();
      await expect(matchingOriginPage.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
