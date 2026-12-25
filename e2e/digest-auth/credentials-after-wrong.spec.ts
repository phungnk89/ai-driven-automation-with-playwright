// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth, httpAuthWrong } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Credential Lifecycle, Caching, and Isolation', () => {
  test.use({ httpCredentials: httpAuthWrong });

  test('Correcting wrong credentials in the same context unlocks the page', async ({
    context,
    page,
  }) => {
    await test.step("In a fresh browser context with httpCredentials username 'admin' and password 'wrong', navigate to https://the-intern...", async () => {
      const wrongCredentialsResponse = await page.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(wrongCredentialsResponse).not.toBeNull();
      expect(wrongCredentialsResponse!.status()).toBe(401);

      // expect: Heading 'Digest Auth' is not present.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toHaveCount(0);
    });

    await test.step("Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp...", async () => {
      await context.setHTTPCredentials(httpAuth);
      const correctedResponse = await page.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(correctedResponse).not.toBeNull();
      expect(correctedResponse!.status()).toBe(200);

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Reload the page and capture the reload response.', async () => {
      const reloadResponse = await page.reload();

      // expect: The reload response status is 200.
      expect(reloadResponse).not.toBeNull();
      expect(reloadResponse!.status()).toBe(200);

      // expect: Heading 'Digest Auth' and the congratulations text remain visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
