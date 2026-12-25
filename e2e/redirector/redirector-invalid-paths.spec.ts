// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Redirect Link', () => {
  test('Unknown and trailing-slash redirect paths return 404', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/redirector/ (trailing slash).
    const redirectorSlash = await page.goto('/redirector/');

    // expect: Response status is 404.
    expect(redirectorSlash?.status()).toBe(404);

    // expect: URL stays https://the-internet.herokuapp.com/redirector/.
    await expect(page).toHaveURL('/redirector/');

    // 2. Navigate to https://the-internet.herokuapp.com/redirect/ (trailing slash).
    const redirectSlash = await page.goto('/redirect/');

    // expect: Response status is 404.
    expect(redirectSlash?.status()).toBe(404);

    // expect: URL stays https://the-internet.herokuapp.com/redirect/.
    await expect(page).toHaveURL('/redirect/');

    // 3. Navigate back to https://the-internet.herokuapp.com/redirector (exact path).
    const exact = await page.goto('/redirector');

    // expect: Response status is 200 and heading 'Redirection' is visible, confirming only exact paths work.
    expect(exact?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();
  });
});
