// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Redirect Link', () => {
  test('Unknown and trailing-slash redirect paths return 404', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/redirector/ (trailing slash).', async () => {
      const redirectorSlash = await page.goto('/redirector/');

      // expect: Response status is 404.
      expect(redirectorSlash?.status()).toBe(404);

      // expect: URL stays https://the-internet.herokuapp.com/redirector/.
      await expect(page).toHaveURL('/redirector/');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/redirect/ (trailing slash).', async () => {
      const redirectSlash = await page.goto('/redirect/');

      // expect: Response status is 404.
      expect(redirectSlash?.status()).toBe(404);

      // expect: URL stays https://the-internet.herokuapp.com/redirect/.
      await expect(page).toHaveURL('/redirect/');
    });

    await test.step('Navigate back to https://the-internet.herokuapp.com/redirector (exact path).', async () => {
      const exact = await page.goto('/redirector');

      // expect: Response status is 200 and heading 'Redirection' is visible, confirming only exact paths work.
      expect(exact?.status()).toBe(200);
      await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();
    });
  });
});
