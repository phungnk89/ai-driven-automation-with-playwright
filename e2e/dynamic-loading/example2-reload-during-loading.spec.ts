// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 2: Element rendered after the fact', () => {
  test('Reloading while loading cancels the pending render and resets the page', async ({
    page,
  }) => {
    let startButton: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.', async () => {
      await page.goto('/dynamic_loading/2');
      startButton = page.getByRole('button', { name: 'Start' });
      await expect(startButton).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });

    await test.step("Click the 'Start' button.", async () => {
      await startButton.click();
      const loading = page.locator('#loading');
      await expect(loading).toBeVisible();
      await expect(loading).toContainText('Loading...');
      await expect(startButton).toBeHidden();
    });

    await test.step('Reload the page immediately, before the 5-second delay elapses (page.reload()).', async () => {
      await page.reload();
      await expect(page).toHaveURL('/dynamic_loading/2');
      await expect(startButton).toBeVisible();
      await expect(startButton).toBeEnabled();
      await expect(page.getByText('Loading...')).toHaveCount(0);
      await expect(page.locator('#loading')).toHaveCount(0);
      await expect(page.locator('#finish')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });

    await test.step('Wait 6 seconds (longer than the original 5-second delay).', async () => {
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing boundary from the spec (5s simulated delay)
      await page.waitForTimeout(6000);
      await expect(startButton).toBeVisible();
      await expect(page.locator('#loading')).toHaveCount(0);
      await expect(page.getByText('Loading...')).toHaveCount(0);
      await expect(page.locator('#finish')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
    });
  });
});
