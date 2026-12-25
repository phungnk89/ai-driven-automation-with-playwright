// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 2: Element rendered after the fact', () => {
  test('Start can be activated with the keyboard', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
    await page.goto('/dynamic_loading/2');
    const startButton = page.getByRole('button', { name: 'Start' });
    await expect(startButton).toBeVisible();

    // 2. Move keyboard focus to the 'Start' button (Tab or focus) and verify it is focused.
    await startButton.focus();
    await expect(startButton).toBeFocused();

    // 3. Press the Enter key.
    await page.keyboard.press('Enter');
    const loading = page.locator('#loading');
    await expect(loading).toBeVisible();
    await expect(loading).toContainText('Loading...');
    await expect(startButton).toBeHidden();
    await expect(page.locator('#finish')).toHaveCount(0);

    // 4. Wait for the 'Hello World!' heading to become visible (timeout 10 seconds).
    const helloHeading = page.getByRole('heading', {
      name: 'Hello World!',
      level: 4,
    });
    await expect(helloHeading).toBeVisible({ timeout: 10000 });
    await expect(loading).toBeHidden();
    await expect(startButton).toBeHidden();
  });
});
