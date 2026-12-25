// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Cross-example flow and routing errors', () => {
  test('Complete both examples sequentially starting from the index', async ({ page }) => {
    let example1Link: import('@playwright/test').Locator;
    let example2Link: import('@playwright/test').Locator;
    let startButton: import('@playwright/test').Locator;
    let helloHeading: import('@playwright/test').Locator;
    let loading: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading.', async () => {
      await page.goto('/dynamic_loading');
      example1Link = page.getByRole('link', {
        name: 'Example 1: Element on page that is hidden',
      });
      example2Link = page.getByRole('link', {
        name: 'Example 2: Element rendered after the fact',
      });
      await expect(example1Link).toBeVisible();
      await expect(example2Link).toBeVisible();
    });

    await test.step("Click the link 'Example 1: Element on page that is hidden'.", async () => {
      await example1Link.click();
      await expect(page).toHaveURL('/dynamic_loading/1');
      startButton = page.getByRole('button', { name: 'Start' });
      helloHeading = page.getByRole('heading', {
        name: 'Hello World!',
        level: 4,
      });
      await expect(startButton).toBeVisible();
      await expect(helloHeading).toBeHidden();
    });

    await test.step("Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
      await startButton.click();
      loading = page.locator('#loading');
      await expect(helloHeading).toBeVisible({ timeout: 10000 });
      await expect(loading).toBeHidden();
      await expect(startButton).toBeHidden();
    });

    await test.step('Go back to the index in browser history (page.goBack()).', async () => {
      await page.goBack();
      await expect(page).toHaveURL('/dynamic_loading');
      await expect(example2Link).toBeVisible();
    });

    await test.step("Click the link 'Example 2: Element rendered after the fact'.", async () => {
      await example2Link.click();
      await expect(page).toHaveURL('/dynamic_loading/2');
      await expect(startButton).toBeVisible();
      await expect(page.locator('#finish')).toHaveCount(0);
      await expect(helloHeading).toHaveCount(0);
    });

    await test.step("Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).", async () => {
      await startButton.click();
      await expect(helloHeading).toBeVisible({ timeout: 10000 });
      await expect(page.locator('#finish')).toHaveCount(1);
      await expect(page.locator('#finish h4')).toHaveCount(1);
      await expect(loading).toBeHidden();
      await expect(startButton).toBeHidden();
    });
  });
});
