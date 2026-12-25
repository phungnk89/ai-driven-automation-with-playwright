// spec: specs/subdirectories.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Child subdirectory pages', () => {
  test('/subdirectories/one shows its path and links to parent and sibling', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one and keep the main response.', async () => {
      const response = await page.goto('/subdirectories/one');

      // expect: The response status is 200.
      expect(response?.status()).toBe(200);

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: URL is https://the-internet.herokuapp.com/subdirectories/one.
      await expect(page).toHaveURL('/subdirectories/one');

      // expect: Heading level 1 "Subdirectory One" is visible and is the only heading in #content.
      await expect(page.getByRole('heading', { name: 'Subdirectory One', level: 1 })).toBeVisible();
      await expect(page.locator('#content').getByRole('heading')).toHaveCount(1);
    });

    await test.step('Inspect the "You are here" indicator.', async () => {
      // expect: Text "You are here:" is visible.
      await expect(page.locator('#content')).toContainText('You are here:');

      // expect: The first #content pre text is "/subdirectories/one".
      await expect(page.locator('#content pre').first()).toHaveText('/subdirectories/one');
    });

    await test.step('Inspect the ordered list of links.', async () => {
      // expect: #content ol li texts (trimmed) are ["/subdirectories", "/subdirectories/two"] in that order.
      expect(
        await page
          .locator('#content ol li')
          .evaluateAll((els) => els.map((el) => el.textContent?.trim())),
      ).toEqual(['/subdirectories', '/subdirectories/two']);

      // expect: #content ol li a count is 2 with href attributes ["/subdirectories", "/subdirectories/two"].
      const links = page.locator('#content ol li a');
      await expect(links).toHaveCount(2);
      expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
        '/subdirectories',
        '/subdirectories/two',
      ]);

      // expect: Link texts are "/subdirectories" and "/subdirectories/two", each wrapping a <pre>.
      expect(await links.evaluateAll((els) => els.map((el) => el.textContent?.trim()))).toEqual([
        '/subdirectories',
        '/subdirectories/two',
      ]);
      await expect(page.locator('#content ol li a pre')).toHaveCount(2);
      await expect(page.locator('#content ol li a pre')).toHaveText([
        '/subdirectories',
        '/subdirectories/two',
      ]);

      // expect: No link to "/subdirectories/one" exists inside #content.
      await expect(page.locator('#content a[href="/subdirectories/one"]')).toHaveCount(0);
    });
  });
});
