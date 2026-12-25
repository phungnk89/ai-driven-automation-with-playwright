// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 1: Element on page that is hidden', () => {
  test('Example 1 initial state', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    await page.goto('/dynamic_loading/1');
    await expect(page).toHaveTitle('The Internet');
    await expect(page).toHaveURL('/dynamic_loading/1');
    await expect(
      page.getByRole('heading', {
        name: 'Dynamically Loaded Page Elements',
        level: 3,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Example 1: Element on page that is hidden',
        level: 4,
      }),
    ).toBeVisible();
    const startButton = page.getByRole('button', { name: 'Start' });
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();

    // The result container #finish exists in the DOM but is hidden.
    const finish = page.locator('#finish');
    await expect(finish).toHaveCount(1);
    await expect(finish).toHaveCSS('display', 'none');
    await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toBeHidden();
    await expect(finish.locator('h4')).toBeHidden();

    await expect(page.getByText('Loading...')).toHaveCount(0);
    await expect(page.locator('#loading')).toHaveCount(0);
  });
});
