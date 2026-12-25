// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Figure hover interactions', () => {
  test('Hovering a figure reveals its caption and profile link', async ({ page }) => {
    let figures: import('@playwright/test').Locator;
    let captions: import('@playwright/test').Locator;

    await test.step('Navigate to /hovers.', async () => {
      await page.goto('/hovers');
      figures = page.locator('.figure');
      captions = page.locator('.figcaption');

      // expect: The three figures are visible and all captions are hidden.
      await expect(figures).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(figures.nth(i)).toBeVisible();
        await expect(captions.nth(i)).toBeHidden();
      }
    });

    await test.step('Hover the first figure (`.figure` nth 0) or its image.', async () => {
      await figures.nth(0).hover();

      // expect: The first figure's `.figcaption` becomes visible (computed display 'block').
      await expect(captions.nth(0)).toBeVisible();
      await expect(captions.nth(0)).toHaveCSS('display', 'block');

      // expect: Heading level 5 'name: user1' inside the first caption is visible.
      await expect(page.getByRole('heading', { level: 5, name: 'name: user1' })).toBeVisible();

      // expect: The first figure's link 'View profile' (href '/users/1') is visible.
      const link = figures.nth(0).locator('.figcaption a');
      await expect(link).toBeVisible();
      await expect(link).toHaveText('View profile');
      await expect(link).toHaveAttribute('href', '/users/1');

      // expect: `getByRole('link', { name: 'View profile' })` now matches exactly 1 visible link with text 'View profile'.
      const visibleProfileLinks = page.getByRole('link', { name: 'View profile' });
      await expect(visibleProfileLinks).toHaveCount(1);
      await expect(visibleProfileLinks).toHaveText('View profile');

      // expect: The second and third figures' captions remain hidden.
      await expect(captions.nth(1)).toBeHidden();
      await expect(captions.nth(2)).toBeHidden();
    });
  });
});
