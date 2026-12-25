// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Frame endpoint and edge cases', () => {
  test('Trailing slash returns 404', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/iframes_advanced/ and capture the response.
    const response = await page.goto('/iframes_advanced/');

    // expect: The response status is 404.
    expect(response?.status()).toBe(404);

    // expect: The body contains 'Not Found'.
    await expect(page.locator('body')).toContainText('Not Found');

    // expect: No 'Advanced Iframes' heading or iframe elements are rendered.
    await expect(page.getByRole('heading', { name: 'Advanced Iframes' })).toHaveCount(0);
    await expect(page.locator('iframe')).toHaveCount(0);
  });
});
