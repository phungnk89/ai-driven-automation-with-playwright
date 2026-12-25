// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 2: Element rendered after the fact', () => {
  test('Result does not exist before the delay completes (timing boundary)', async ({ page }) => {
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

    await test.step("Click the 'Start' button.", async () => {
      await startButton.click();
      loading = page.locator('#loading');
      await expect(loading).toBeVisible();
      await expect(loading).toContainText('Loading...');
      await expect(startButton).toBeHidden();
    });

    await test.step('Wait about 1 second (well below the 5-second simulated delay).', async () => {
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing boundary from the spec (5s simulated delay)
      await page.waitForTimeout(1000);
      await expect(loading).toBeVisible();
      await expect(loading).toContainText('Loading...');
      await expect(helloHeading).toHaveCount(0);
      await expect(page.locator('#finish')).toHaveCount(0);
    });

    await test.step("Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds).", async () => {
      await expect(helloHeading).toBeVisible({ timeout: 10000 });
      await expect(loading).toBeHidden();
      await expect(page.getByText('Loading...')).toBeHidden();
      await expect(startButton).toBeHidden();
    });
  });
});
