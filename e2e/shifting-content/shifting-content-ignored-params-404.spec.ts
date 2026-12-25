// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shifting Content', () => {
  test('Index query parameters are ignored and unknown subpaths return 404', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content?mode=menu&time=2&pixel_shift=100.', async () => {
      await page.goto('/shifting_content?mode=menu&time=2&pixel_shift=100');

      // expect: URL retains the query string.
      await expect(page).toHaveURL('/shifting_content?mode=menu&time=2&pixel_shift=100');

      // expect: Heading is still 'Shifting Content' with the same three variant links.
      await expect(page.getByRole('heading', { name: 'Shifting Content', level: 3 })).toBeVisible();
      const links = page.locator('#content a');
      await expect(links).toHaveCount(3);
      await expect(links).toHaveText([
        'Example 1: Menu Element',
        'Example 2: An image',
        'Example 3: List',
      ]);
      expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
        '/shifting_content/menu',
        '/shifting_content/image',
        '/shifting_content/list',
      ]);

      // expect: No image, menu list, or shifted list content appears on the index page.
      await expect(page.locator('#content img')).toHaveCount(0);
      await expect(page.locator('#content ul')).toHaveCount(0);
      await expect(page.locator('#content li')).toHaveCount(0);
      await expect(page.locator('#content .shift')).toHaveCount(0);
      await expect(page.locator('#content .large-6')).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/nope.', async () => {
      const response = await page.goto('/shifting_content/nope');

      // expect: Response status is 404.
      expect(response?.status()).toBe(404);

      // expect: URL remains https://the-internet.herokuapp.com/shifting_content/nope.
      await expect(page).toHaveURL('/shifting_content/nope');

      // expect: No 'Shifting Content' heading or variant links are present.
      await expect(page.getByRole('heading', { name: 'Shifting Content' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: /Example [123]:/ })).toHaveCount(0);
      await expect(page.locator('#content a')).toHaveCount(0);
    });
  });
});
