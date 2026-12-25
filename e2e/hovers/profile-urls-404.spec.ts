// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Profile links and state reset', () => {
  test('Direct navigation to profile URLs returns 404', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/users/1.', async () => {
      const response1 = await page.goto('/users/1');

      // expect: Response status is 404.
      expect(response1?.status()).toBe(404);

      // expect: Heading level 1 'Not Found' is visible.
      await expect(page.getByRole('heading', { level: 1, name: 'Not Found' })).toBeVisible();

      // expect: Document title is empty and the page body text is 'Not Found'.
      await expect(page).toHaveTitle('');
      await expect(page.locator('body')).toHaveText('Not Found');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/users/2 and then https://the-internet.herokuapp.com/users/3.', async () => {
      for (const id of [2, 3]) {
        const response = await page.goto(`/users/${id}`);
        // expect: Each navigation returns HTTP 404.
        expect(response?.status()).toBe(404);
        // expect: Each page shows heading level 1 'Not Found' and no caption/user profile content.
        await expect(page.getByRole('heading', { level: 1, name: 'Not Found' })).toBeVisible();
        await expect(page.locator('.figcaption')).toHaveCount(0);
        await expect(page.locator('.figure')).toHaveCount(0);
      }

      // expect: Navigating back to /hovers restores the three figures with all captions hidden.
      await page.goto('/hovers');
      await expect(page.locator('.figure')).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(page.locator('.figure').nth(i)).toBeVisible();
        await expect(page.locator('.figcaption').nth(i)).toBeHidden();
      }
    });
  });
});
