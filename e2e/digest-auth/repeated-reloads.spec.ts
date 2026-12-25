// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Credential Lifecycle, Caching, and Isolation', () => {
  test.use({ httpCredentials: httpAuth });

  test('Repeated reloads remain authenticated', async ({ page }) => {
    let recordedBodyText: string;

    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
      const response = await page.goto('/digest_auth');
      recordedBodyText = await page.locator('body').innerText();

      // expect: The navigation response status is 200.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Reload the page three times in sequence, capturing each reload response.', async () => {
      for (let reloadIndex = 1; reloadIndex <= 3; reloadIndex++) {
        const reloadResponse = await page.reload();

        // expect: Each of the three reload responses has status 200.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(200);

        // expect: After each reload, heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();

        // expect: After each reload, the page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
        await expect(page).toHaveURL('/digest_auth');
        await expect(page).toHaveTitle('The Internet');

        // expect: The recorded body text is identical on every load.
        const reloadedBodyText = page.locator('body');
        await expect(reloadedBodyText).toHaveText(recordedBodyText);
      }
    });
  });
});
