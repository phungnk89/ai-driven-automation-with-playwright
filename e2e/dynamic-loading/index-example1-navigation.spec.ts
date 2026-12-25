// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic Loading index page and navigation', () => {
  test('Index to Example 1 navigation and back', async ({ page }) => {
    let example1Link: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading.', async () => {
      await page.goto('/dynamic_loading');
      example1Link = page.getByRole('link', {
        name: 'Example 1: Element on page that is hidden',
      });
      await expect(example1Link).toBeVisible();
    });

    await test.step("Click the link 'Example 1: Element on page that is hidden'.", async () => {
      await example1Link.click();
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
      await expect(page.getByText('Loading...')).toBeHidden();
      await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toBeHidden();
    });

    await test.step('Go back in browser history (page.goBack()).', async () => {
      await page.goBack();
      await expect(page).toHaveURL('/dynamic_loading');
      await expect(
        page.getByRole('heading', {
          name: 'Dynamically Loaded Page Elements',
          level: 3,
        }),
      ).toBeVisible();
      await expect(example1Link).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: 'Example 2: Element rendered after the fact',
        }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
    });
  });
});
