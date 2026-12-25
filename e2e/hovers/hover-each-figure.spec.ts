// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Figure hover interactions', () => {
  test('Hovering each figure reveals only the matching caption', async ({ page }) => {
    let figures: import('@playwright/test').Locator;
    let captions: import('@playwright/test').Locator;

    await test.step('Navigate to /hovers and hover `.figure` nth 0.', async () => {
      await page.goto('/hovers');
      figures = page.locator('.figure');
      captions = page.locator('.figcaption');
      await figures.nth(0).hover();

      // expect: Only the first caption is visible and shows 'name: user1' with link '/users/1'.
      await expect(captions.nth(0)).toBeVisible();
      await expect(captions.nth(1)).toBeHidden();
      await expect(captions.nth(2)).toBeHidden();
      await expect(captions.nth(0).locator('h5')).toHaveText('name: user1');
      await expect(captions.nth(0).locator('a')).toHaveAttribute('href', '/users/1');
    });

    await test.step('Hover `.figure` nth 1.', async () => {
      await figures.nth(1).hover();

      // expect: Only the second caption is visible and shows 'name: user2' with link '/users/2'.
      await expect(captions.nth(1)).toBeVisible();
      await expect(captions.nth(1).locator('h5')).toHaveText('name: user2');
      await expect(captions.nth(1).locator('a')).toHaveAttribute('href', '/users/2');
      // expect: The first caption is hidden again.
      await expect(captions.nth(0)).toBeHidden();
      // expect: The third caption is hidden.
      await expect(captions.nth(2)).toBeHidden();
    });

    await test.step('Hover `.figure` nth 2.', async () => {
      await figures.nth(2).hover();

      // expect: Only the third caption is visible and shows 'name: user3' with link '/users/3'.
      await expect(captions.nth(2)).toBeVisible();
      await expect(captions.nth(2).locator('h5')).toHaveText('name: user3');
      await expect(captions.nth(2).locator('a')).toHaveAttribute('href', '/users/3');
      // expect: The first and second captions are hidden.
      await expect(captions.nth(0)).toBeHidden();
      await expect(captions.nth(1)).toBeHidden();
      // expect: Exactly one 'View profile' link is visible.
      await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(1);
    });
  });
});
