// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Cross-example flow and routing errors', () => {
  test('Non-numeric example path returns HTTP 404', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/abc and capture the response.
    const response = await page.goto('/dynamic_loading/abc');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
    await expect(page.locator('body')).toHaveText('Not Found');
    await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
    await expect(
      page.getByRole('heading', {
        name: 'Dynamically Loaded Page Elements',
        level: 3,
      }),
    ).toHaveCount(0);
    await expect(page.getByText('Loading...')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
  });
});
