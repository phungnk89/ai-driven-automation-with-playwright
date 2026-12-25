// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 1: Element on page that is hidden', () => {
  test('Start shows the loading indicator then reveals the hidden result', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    await page.goto('/dynamic_loading/1');
    const startButton = page.getByRole('button', { name: 'Start' });
    await expect(startButton).toBeVisible();
    const helloHeading = page.getByRole('heading', {
      name: 'Hello World!',
      level: 4,
    });
    await expect(helloHeading).toBeHidden();
    const loading = page.locator('#loading');
    await expect(loading).toHaveCount(0);

    // 2. Click the 'Start' button.
    await startButton.click();
    const start = page.locator('#start');
    await expect(start).toHaveCSS('display', 'none');
    await expect(startButton).toBeHidden();

    await expect(loading).toBeVisible();
    await expect(loading).toContainText('Loading...');
    const spinner = loading.locator('img');
    await expect(spinner).toBeVisible();
    await expect(spinner).toHaveAttribute('src', '/img/ajax-loader.gif');
    await expect(page.locator('#finish h4')).toBeHidden();

    // 3. Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds for the ~5-second delay).
    await expect(helloHeading).toBeVisible({ timeout: 10000 });
    await expect(helloHeading).toHaveCount(1);
    await expect(loading).toBeHidden();
    await expect(page.getByText('Loading...')).toBeHidden();
    await expect(start).toHaveCSS('display', 'none');
    await expect(startButton).toBeHidden();
  });
});
