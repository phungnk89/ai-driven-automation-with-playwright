// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Filtered navigation', () => {
  test('Open an example from the filtered list', async ({ page }) => {
    await test.step("Navigate to '/' and type 'A/B' into the filter.", async () => {
      await page.goto('/');
      const visibleItems = page.locator('#content ul li:visible');
      const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });
      await filterInput.fill('A/B');

      // expect: Exactly one item is visible: 'A/B Testing'.
      await expect(visibleItems).toHaveCount(1);
      expect((await visibleItems.first().textContent())?.trim()).toBe('A/B Testing');
    });

    await test.step("Click the visible 'A/B Testing' link.", async () => {
      await page.getByRole('link', { name: 'A/B Testing' }).click();

      // expect: The URL becomes https://the-internet.herokuapp.com/abtest.
      await expect(page).toHaveURL('/abtest');

      // expect: The A/B Testing page loads and shows an H3 whose text is 'A/B Test Control' or 'A/B Test Variation 1' (or the baseline 'No A/B Test' if the experiment script is unavailable).
      await expect(
        page.getByRole('heading', {
          level: 3,
          name: /^(A\/B Test Control|A\/B Test Variation 1|No A\/B Test)$/,
        }),
      ).toBeVisible();
    });

    await test.step('Go back in the browser history.', async () => {
      await page.goBack();

      // expect: The URL is https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: The H1 'Welcome to the-internet' and the 76-item example list are present.
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();
      await expect(page.locator('#content ul li')).toHaveCount(76);
    });
  });
});
