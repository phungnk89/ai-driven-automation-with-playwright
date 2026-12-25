// spec: specs/subdirectories.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Child subdirectory pages', () => {
  test('Navigating the full section via links', async ({ page }) => {
    await test.step('Navigate to /subdirectories.', async () => {
      await page.goto('/subdirectories');

      // expect: Heading level 1 "Subdirectories" is visible and the current path <pre> is "/subdirectories".
      await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();
      await expect(page.locator('#content pre').first()).toHaveText('/subdirectories');
    });

    await test.step('Click the link with text "/subdirectories/one" and wait for navigation.', async () => {
      await Promise.all([
        page.waitForURL('**/subdirectories/one'),
        page.getByRole('link', { name: '/subdirectories/one', exact: true }).click(),
      ]);

      // expect: URL becomes https://the-internet.herokuapp.com/subdirectories/one.
      await expect(page).toHaveURL('/subdirectories/one');

      // expect: Heading level 1 "Subdirectory One" is visible.
      await expect(page.getByRole('heading', { name: 'Subdirectory One', level: 1 })).toBeVisible();

      // expect: Current path <pre> is "/subdirectories/one".
      await expect(page.locator('#content pre').first()).toHaveText('/subdirectories/one');
    });

    await test.step('On that page, click the link with text "/subdirectories/two".', async () => {
      await Promise.all([
        page.waitForURL('**/subdirectories/two'),
        page.getByRole('link', { name: '/subdirectories/two', exact: true }).click(),
      ]);

      // expect: URL becomes https://the-internet.herokuapp.com/subdirectories/two.
      await expect(page).toHaveURL('/subdirectories/two');

      // expect: Heading level 1 "Subdirectory Two" is visible.
      await expect(page.getByRole('heading', { name: 'Subdirectory Two', level: 1 })).toBeVisible();

      // expect: Current path <pre> is "/subdirectories/two".
      await expect(page.locator('#content pre').first()).toHaveText('/subdirectories/two');

      // expect: The list links are "/subdirectories" and "/subdirectories/one".
      expect(
        await page
          .locator('#content ol li a')
          .evaluateAll((els) => els.map((el) => el.textContent?.trim())),
      ).toEqual(['/subdirectories', '/subdirectories/one']);
    });

    await test.step('Click the link with text "/subdirectories".', async () => {
      await Promise.all([
        page.waitForURL('**/subdirectories'),
        page.getByRole('link', { name: '/subdirectories', exact: true }).click(),
      ]);

      // expect: URL becomes https://the-internet.herokuapp.com/subdirectories.
      await expect(page).toHaveURL('/subdirectories');

      // expect: Heading level 1 "Subdirectories" is visible.
      await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();

      // expect: Current path <pre> is "/subdirectories" and the list contains the 2 child links.
      await expect(page.locator('#content pre').first()).toHaveText('/subdirectories');
      const childLinks = page.locator('#content ol li a');
      await expect(childLinks).toHaveCount(2);
      expect(
        await childLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
      ).toEqual(['/subdirectories/one', '/subdirectories/two']);
    });

    await test.step('Click the link with text "/subdirectories/two" from the root page.', async () => {
      await Promise.all([
        page.waitForURL('**/subdirectories/two'),
        page.getByRole('link', { name: '/subdirectories/two', exact: true }).click(),
      ]);

      // expect: URL becomes https://the-internet.herokuapp.com/subdirectories/two
      // and heading level 1 "Subdirectory Two" is visible.
      await expect(page).toHaveURL('/subdirectories/two');
      await expect(page.getByRole('heading', { name: 'Subdirectory Two', level: 1 })).toBeVisible();
    });
  });
});
