// spec: specs/subdirectories.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Boundary and error handling', () => {
  test('Header home link and browser history navigation within the section', async ({ page }) => {
    let subdirectoriesLink: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one.', async () => {
      await page.goto('/subdirectories/one');

      // expect: Heading level 1 "Subdirectory One" is visible.
      await expect(page.getByRole('heading', { name: 'Subdirectory One', level: 1 })).toBeVisible();
    });

    await test.step('Click the header home link a.home-link (accessible name "The Internet: home").', async () => {
      await Promise.all([page.waitForURL('/'), page.locator('a.home-link').click()]);

      // expect: URL becomes https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: Heading level 2 "Available Examples" is visible.
      await expect(
        page.getByRole('heading', { name: 'Available Examples', level: 2 }),
      ).toBeVisible();

      // expect: A link with text "Subdirectories" and href="/subdirectories" is visible in the examples list.
      subdirectoriesLink = page.getByRole('link', { name: 'Subdirectories', exact: true });
      await expect(subdirectoriesLink).toBeVisible();
      await expect(subdirectoriesLink).toHaveAttribute('href', '/subdirectories');
    });

    await test.step('Click the "Subdirectories" link.', async () => {
      await Promise.all([page.waitForURL('**/subdirectories'), subdirectoriesLink.click()]);

      // expect: URL becomes https://the-internet.herokuapp.com/subdirectories.
      await expect(page).toHaveURL('/subdirectories');

      // expect: Heading level 1 "Subdirectories" is visible and the current path <pre> is "/subdirectories".
      await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();
      await expect(page.locator('#content pre').first()).toHaveText('/subdirectories');
    });

    await test.step('Call page.goBack(), then page.goForward().', async () => {
      await page.goBack();

      // expect: After goBack() URL is https://the-internet.herokuapp.com/ and heading level 2 "Available Examples" is visible.
      await expect(page).toHaveURL('/');
      await expect(
        page.getByRole('heading', { name: 'Available Examples', level: 2 }),
      ).toBeVisible();

      await page.goForward();

      // expect: After goForward() URL is https://the-internet.herokuapp.com/subdirectories
      // and heading level 1 "Subdirectories" is visible with the 2 child links.
      await expect(page).toHaveURL('/subdirectories');
      await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();
      const childLinks = page.locator('#content ol li a');
      await expect(childLinks).toHaveCount(2);
      expect(
        await childLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
      ).toEqual(['/subdirectories/one', '/subdirectories/two']);
    });
  });
});
