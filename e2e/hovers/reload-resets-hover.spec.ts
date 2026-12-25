// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Profile links and state reset', () => {
  test('Reload clears hover state', async ({ page }) => {
    await test.step('Navigate to /hovers and hover the second figure.', async () => {
      await page.goto('/hovers');
      await page.locator('.figure').nth(1).hover();

      // expect: The second caption 'name: user2' is visible.
      await expect(page.locator('.figcaption').nth(1)).toBeVisible();
      await expect(page.locator('.figcaption').nth(1).locator('h5')).toHaveText('name: user2');
    });

    await test.step('Reload the page (`page.reload()`).', async () => {
      await page.reload();

      // expect: Heading 'Hovers' and all three figures are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Hovers' })).toBeVisible();
      const figures = page.locator('.figure');
      await expect(figures).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(figures.nth(i)).toBeVisible();
      }

      // expect: All three captions are hidden again.
      for (let i = 0; i < 3; i++) {
        await expect(page.locator('.figcaption').nth(i)).toBeHidden();
      }

      // expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
      await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);
    });
  });
});
