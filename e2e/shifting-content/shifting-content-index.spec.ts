// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shifting Content', () => {
  test('Index page content and links to the three variants', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content.', async () => {
      await page.goto('/shifting_content');

      // expect: Page title is 'The Internet' and heading 'Shifting Content' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'Shifting Content', level: 3 })).toBeVisible();

      // expect: The explanatory paragraph about elements shifting a few pixels on each page load is visible.
      const paragraph = page.locator('#content .example p');
      await expect(paragraph).toBeVisible();
      await expect(paragraph).toContainText(
        'elements on a page shifting a few pixels in either direction on each page load',
      );

      // expect: #content contains exactly three links: 'Example 1: Menu Element', 'Example 2: An image', and 'Example 3: List'.
      const links = page.locator('#content a');
      await expect(links).toHaveCount(3);
      await expect(links).toHaveText([
        'Example 1: Menu Element',
        'Example 2: An image',
        'Example 3: List',
      ]);

      // expect: Their hrefs are '/shifting_content/menu', '/shifting_content/image', and '/shifting_content/list' respectively.
      expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
        '/shifting_content/menu',
        '/shifting_content/image',
        '/shifting_content/list',
      ]);
    });

    await test.step("Click 'Example 1: Menu Element'.", async () => {
      await page.getByRole('link', { name: 'Example 1: Menu Element' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/shifting_content/menu.
      await expect(page).toHaveURL('/shifting_content/menu');

      // expect: Heading 'Shifting Content: Menu Element' is visible.
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
      ).toBeVisible();
    });

    await test.step("Return to https://the-internet.herokuapp.com/shifting_content and click 'Example 2: An image'.", async () => {
      await page.goto('/shifting_content');
      await page.getByRole('link', { name: 'Example 2: An image' }).click();

      // expect: URL is https://the-internet.herokuapp.com/shifting_content/image and heading 'Shifting Content: Image' is visible.
      await expect(page).toHaveURL('/shifting_content/image');
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: Image', level: 3 }),
      ).toBeVisible();
    });

    await test.step("Return to https://the-internet.herokuapp.com/shifting_content and click 'Example 3: List'.", async () => {
      await page.goto('/shifting_content');
      await page.getByRole('link', { name: 'Example 3: List' }).click();

      // expect: URL is https://the-internet.herokuapp.com/shifting_content/list and heading 'Shifting Content: List' is visible.
      await expect(page).toHaveURL('/shifting_content/list');
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: List', level: 3 }),
      ).toBeVisible();
    });
  });
});
