// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant switching and edge cases', () => {
  test('Trailing slash returns 404', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/accessibility_issues/ and capture the response.
    const response = await page.goto('/accessibility_issues/');

    // expect: The response status is 404.
    expect(response?.status()).toBe(404);

    // expect: The body contains 'Not Found'.
    await expect(page.locator('body')).toContainText('Not Found');

    // expect: No 'Accessibility Issues' heading or #known-issues table is rendered.
    await expect(page.getByRole('heading', { name: 'Accessibility Issues' })).toHaveCount(0);
    await expect(page.locator('#known-issues')).toHaveCount(0);
  });
});
