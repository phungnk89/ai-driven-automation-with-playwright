// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 2: Element rendered after the fact', () => {
  test('Example 2 initial state', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
    await page.goto('/dynamic_loading/2');
    await expect(page).toHaveTitle('The Internet');
    await expect(page).toHaveURL('/dynamic_loading/2');
    await expect(
      page.getByRole('heading', {
        name: 'Dynamically Loaded Page Elements',
        level: 3,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Example 2: Element rendered after the fact',
        level: 4,
      }),
    ).toBeVisible();
    const startButton = page.getByRole('button', { name: 'Start' });
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();

    await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    await expect(page.locator('#finish')).toHaveCount(0);
    await expect(page.getByText('Loading...')).toHaveCount(0);
    await expect(page.locator('#loading')).toHaveCount(0);
  });
});
