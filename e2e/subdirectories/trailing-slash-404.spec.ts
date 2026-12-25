// spec: specs/subdirectories.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Boundary and error handling', () => {
  test('Trailing slash paths return 404 Not Found', async ({ page }) => {
    let response: import('@playwright/test').Response | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one/ (trailing slash) and keep the response.', async () => {
      response = await page.goto('/subdirectories/one/');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: Heading level 1 "Not Found" is visible and the body text (trimmed) is "Not Found".
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

      // expect: Document title is empty.
      await expect(page).toHaveTitle('');

      // expect: #content and #page-footer do not exist on the page (count 0).
      await expect(page.locator('#content')).toHaveCount(0);
      await expect(page.locator('#page-footer')).toHaveCount(0);

      // expect: URL remains https://the-internet.herokuapp.com/subdirectories/one/.
      await expect(page).toHaveURL('/subdirectories/one/');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/two/ and keep the response.', async () => {
      response = await page.goto('/subdirectories/two/');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

      // expect: No app content (#content count 0) and no "Subdirectory Two" heading exists.
      await expect(page.locator('#content')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Subdirectory Two' })).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/ (trailing slash on the section root) and keep the resp...', async () => {
      response = await page.goto('/subdirectories/');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

      // expect: No "Subdirectories" heading is present.
      await expect(page.getByRole('heading', { name: 'Subdirectories' })).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one// (double trailing slash) and keep the response.', async () => {
      response = await page.goto('/subdirectories/one//');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: Heading level 1 "Not Found" is visible and no "Subdirectory One" heading exists.
      await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Subdirectory One' })).toHaveCount(0);
    });
  });
});
