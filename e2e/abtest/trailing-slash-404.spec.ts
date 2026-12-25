// spec: specs/abtest.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and shared chrome', () => {
  test('Trailing slash returns 404', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/abtest/ and capture the response.
    const response = await page.goto('/abtest/');

    // expect: The response status is 404.
    expect(response?.status()).toBe(404);

    // expect: The page body contains 'Not Found'.
    await expect(page.locator('body')).toContainText('Not Found');

    // expect: No .example block or A/B Test heading is rendered.
    await expect(page.locator('.example')).toHaveCount(0);
    await expect(page.locator('#content h3')).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: /A\/B Test (Control|Variation 1)|No A\/B Test/ }),
    ).toHaveCount(0);

    // expect: The page title is empty or does not contain 'The Internet'.
    await expect(page).not.toHaveTitle(/The Internet/);
  });
});
