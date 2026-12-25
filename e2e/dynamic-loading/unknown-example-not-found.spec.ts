// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Cross-example flow and routing errors', () => {
  test('Out-of-range example numbers return HTTP 404', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/3 and capture the response.', async () => {
      const response3 = await page.goto('/dynamic_loading/3');
      expect(response3?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.locator('body')).toHaveText('Not Found');
      await expect(page.locator('h1')).toHaveText('Not Found');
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

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/0 and capture the response.', async () => {
      const response0 = await page.goto('/dynamic_loading/0');
      expect(response0?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/12 and capture the response.', async () => {
      const response12 = await page.goto('/dynamic_loading/12');
      expect(response12?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });
  });
});
