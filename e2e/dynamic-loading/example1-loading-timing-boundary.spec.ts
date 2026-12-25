// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Example 1: Element on page that is hidden', () => {
  test('Loading indicator remains visible until the delay completes (timing boundary)', async ({
    page,
  }) => {
    let startButton: import('@playwright/test').Locator;
    let finishHeading: import('@playwright/test').Locator;
    let loading: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.', async () => {
      await page.goto('/dynamic_loading/1');
      startButton = page.getByRole('button', { name: 'Start' });
      await expect(startButton).toBeVisible();
      finishHeading = page.locator('#finish h4');
      await expect(finishHeading).toBeHidden();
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
      await expect(finishHeading).toBeHidden();
    });

    await test.step("Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds).", async () => {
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
});
