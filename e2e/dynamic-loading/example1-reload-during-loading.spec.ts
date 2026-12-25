// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 1: Element on page that is hidden', () => {
  test('Reloading while loading cancels the pending load and resets the page', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    await page.goto('/dynamic_loading/1');
    const startButton = page.getByRole('button', { name: 'Start' });
    const finishHeading = page.locator('#finish h4');
    await expect(startButton).toBeVisible();
    await expect(finishHeading).toBeHidden();

    // 2. Click the 'Start' button.
    await startButton.click();
    const loading = page.locator('#loading');
    await expect(loading).toBeVisible();
    await expect(loading).toContainText('Loading...');
    await expect(startButton).toBeHidden();

    // 3. Reload the page immediately, before the 5-second delay elapses (page.reload()).
    await page.reload();
    await expect(page).toHaveURL('/dynamic_loading/1');
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();
    await expect(page.getByText('Loading...')).toHaveCount(0);
    await expect(page.locator('#loading')).toHaveCount(0);
    await expect(finishHeading).toBeHidden();

    // 4. Wait 6 seconds (longer than the original 5-second delay).
    // eslint-disable-next-line playwright/no-wait-for-timeout -- timing boundary from the spec (5s simulated delay)
    await page.waitForTimeout(6000);
    await expect(startButton).toBeVisible();
    await expect(page.locator('#loading')).toHaveCount(0);
    await expect(page.getByText('Loading...')).toHaveCount(0);
    await expect(finishHeading).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toBeHidden();
  });
});
