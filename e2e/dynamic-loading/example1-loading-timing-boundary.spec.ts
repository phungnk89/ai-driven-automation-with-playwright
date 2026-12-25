// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 1: Element on page that is hidden', () => {
  test('Loading indicator remains visible until the delay completes (timing boundary)', async ({
    page,
  }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    await page.goto('/dynamic_loading/1');
    const startButton = page.getByRole('button', { name: 'Start' });
    await expect(startButton).toBeVisible();
    const finishHeading = page.locator('#finish h4');
    await expect(finishHeading).toBeHidden();

    // 2. Click the 'Start' button.
    await startButton.click();
    const loading = page.locator('#loading');
    await expect(loading).toBeVisible();
    await expect(loading).toContainText('Loading...');
    await expect(startButton).toBeHidden();

    // 3. Wait about 1 second (well below the 5-second simulated delay).
    // eslint-disable-next-line playwright/no-wait-for-timeout -- timing boundary from the spec (5s simulated delay)
    await page.waitForTimeout(1000);
    await expect(loading).toBeVisible();
    await expect(loading).toContainText('Loading...');
    await expect(finishHeading).toBeHidden();

    // 4. Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds).
    const helloHeading = page.getByRole('heading', {
      name: 'Hello World!',
      level: 4,
    });
    await expect(helloHeading).toBeVisible({ timeout: 10000 });
    await expect(loading).toBeHidden();
    await expect(page.getByText('Loading...')).toBeHidden();
    await expect(startButton).toBeHidden();
  });
});
