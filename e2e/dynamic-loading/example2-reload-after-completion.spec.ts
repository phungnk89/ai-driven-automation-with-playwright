// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 2: Element rendered after the fact', () => {
  test('Reloading after completion resets the page and allows a second run', async ({ page }) => {
    let startButton: import('@playwright/test').Locator;
    let helloHeading: import('@playwright/test').Locator;
    let loading: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.', async () => {
      await page.goto('/dynamic_loading/2');
      startButton = page.getByRole('button', { name: 'Start' });
      helloHeading = page.getByRole('heading', {
        name: 'Hello World!',
        level: 4,
      });
      await expect(startButton).toBeVisible();
      await expect(helloHeading).toHaveCount(0);
    });

    await test.step("Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
      await startButton.click();
      await expect(helloHeading).toBeVisible({ timeout: 10000 });
      await expect(startButton).toBeHidden();
    });

    await test.step('Reload the page.', async () => {
      await page.reload();
      await expect(page).toHaveURL('/dynamic_loading/2');
      await expect(startButton).toBeVisible();
      await expect(page.locator('#finish')).toHaveCount(0);
      await expect(helloHeading).toHaveCount(0);
      await expect(page.getByText('Loading...')).toHaveCount(0);
    });

    await test.step("Click the 'Start' button again.", async () => {
      await startButton.click();
      loading = page.locator('#loading');
      await expect(loading).toBeVisible();
      await expect(loading).toContainText('Loading...');
      await expect(startButton).toBeHidden();
      await expect(page.locator('#finish')).toHaveCount(0);
      await expect(helloHeading).toHaveCount(0);
    });

    await test.step("Wait for the 'Hello World!' heading to become visible again (timeout 10 seconds).", async () => {
      await expect(helloHeading).toBeVisible({ timeout: 10000 });
      await expect(page.locator('#finish')).toHaveCount(1);
      await expect(page.locator('#finish h4')).toHaveCount(1);
      await expect(loading).toBeHidden();
      await expect(startButton).toBeHidden();
    });
  });
});
