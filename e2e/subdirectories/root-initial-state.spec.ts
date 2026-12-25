// spec: specs/subdirectories.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Root subdirectory page', () => {
  test('Initial state of /subdirectories', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories (baseURL + /subdirectories) and keep the main response.', async () => {
      const response = await page.goto('/subdirectories');

      // expect: The response status is 200.
      expect(response?.status()).toBe(200);

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 1 "Subdirectories" is visible.
      await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();

      // expect: #content has no h2, h3 or h4 headings (only the h1).
      await expect(page.locator('#content h2')).toHaveCount(0);
      await expect(page.locator('#content h3')).toHaveCount(0);
      await expect(page.locator('#content h4')).toHaveCount(0);
      await expect(page.locator('#content h1')).toHaveCount(1);

      // expect: URL is https://the-internet.herokuapp.com/subdirectories with no query string.
      await expect(page).toHaveURL('/subdirectories');
      expect(new URL(page.url()).search).toBe('');
    });

    await test.step('Inspect the "You are here" indicator and the ordered list.', async () => {
      // expect: Text "You are here:" is visible inside #content .example.
      await expect(page.locator('#content .example')).toContainText('You are here:');

      // expect: #content pre texts are exactly ["/subdirectories", "/subdirectories/one", "/subdirectories/two"].
      const pres = page.locator('#content pre');
      await expect(pres).toHaveText([
        '/subdirectories',
        '/subdirectories/one',
        '/subdirectories/two',
      ]);

      // expect: The first #content pre (current path, outside the list) has text "/subdirectories".
      await expect(pres.first()).toHaveText('/subdirectories');

      // expect: #content ol count is 1 and #content ol li count is 2.
      await expect(page.locator('#content ol')).toHaveCount(1);
      await expect(page.locator('#content ol li')).toHaveCount(2);
    });

    await test.step('Inspect site chrome.', async () => {
      // expect: Skip link a.skip-link has href="#content".
      await expect(page.locator('a.skip-link')).toHaveAttribute('href', '#content');

      // expect: Header home link a.home-link has href="/" and accessible name "The Internet: home".
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(page.locator('a.home-link')).toHaveAttribute('href', '/');
      await expect(page.locator('a.home-link')).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible and have target="_blank".
      const selenium = page.getByRole('link', { name: 'Elemental Selenium' });
      const sauceLabs = page.getByRole('link', { name: 'Sauce Labs' });
      await expect(selenium).toBeVisible();
      await expect(selenium).toHaveAttribute('target', '_blank');
      await expect(sauceLabs).toBeVisible();
      await expect(sauceLabs).toHaveAttribute('target', '_blank');
    });
  });
});
