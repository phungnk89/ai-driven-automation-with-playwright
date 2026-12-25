// spec: specs/subdirectories.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Boundary and error handling', () => {
  test('Unknown child and deeper nested paths return 404 Not Found', async ({ page }) => {
    let response: import('@playwright/test').Response | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/three and keep the response.', async () => {
      response = await page.goto('/subdirectories/three');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: Heading level 1 "Not Found" is visible and body text (trimmed) is "Not Found".
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

      // expect: Document title is empty.
      await expect(page).toHaveTitle('');

      // expect: #content count is 0 and no footer links ("Elemental Selenium", "Sauce Labs") are present.
      await expect(page.locator('#content')).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one/extra and keep the response.', async () => {
      response = await page.goto('/subdirectories/one/extra');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

      // expect: No "Subdirectory One" heading and no #content element are present.
      await expect(page.getByRole('heading', { name: 'Subdirectory One' })).toHaveCount(0);
      await expect(page.locator('#content')).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/two/extra and keep the response.', async () => {
      response = await page.goto('/subdirectories/two/extra');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: Heading level 1 "Not Found" is visible and no "Subdirectory Two" heading exists.
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Subdirectory Two' })).toHaveCount(0);
    });
  });
});
