// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Cross-example flow and routing errors', () => {
  test('Trailing-slash URLs return HTTP 404', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/ and capture the response.', async () => {
      const responseIndex = await page.goto('/dynamic_loading/');
      expect(responseIndex?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.locator('body')).toHaveText('Not Found');
      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      await expect(
        page.getByRole('heading', {
          name: 'Dynamically Loaded Page Elements',
          level: 3,
        }),
      ).toHaveCount(0);
      await expect(
        page.getByRole('link', {
          name: 'Example 1: Element on page that is hidden',
        }),
      ).toHaveCount(0);
      await expect(
        page.getByRole('link', {
          name: 'Example 2: Element rendered after the fact',
        }),
      ).toHaveCount(0);
      await expect(page.locator('a')).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/1/ and capture the response.', async () => {
      const responseExample1 = await page.goto('/dynamic_loading/1/');
      expect(responseExample1?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      await expect(page.getByText('Loading...')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2/ and capture the response.', async () => {
      const responseExample2 = await page.goto('/dynamic_loading/2/');
      expect(responseExample2?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
      await expect(page.getByText('Loading...')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });
  });
});
