// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Disappearing Elements', () => {
  test('Home link navigates to the examples index', async ({ page }) => {
    let homeLink: import('@playwright/test').Locator;

    await test.step('Navigate to /disappearing_elements.', async () => {
      await page.goto('/disappearing_elements');
      homeLink = page.getByRole('link', { name: 'Home', exact: true });

      // expect: The 'Home' link with href '/' is visible in the navigation list.
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', '/');
    });

    await test.step("Click the 'Home' link in the navigation list and wait for navigation.", async () => {
      const responsePromise = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === '/' && response.request().isNavigationRequest(),
      );
      await homeLink.click();
      const response = await responsePromise;

      // expect: The URL becomes https://the-internet.herokuapp.com/ (the app home page), which loads with HTTP 200.
      await expect(page).toHaveURL('/');
      expect(response.status()).toBe(200);

      // expect: A list of available examples is visible (e.g. a link for 'Disappearing Elements' pointing to /disappearing_elements).
      const exampleLink = page.locator('a[href="/disappearing_elements"]');
      await expect(exampleLink).toBeVisible();
      await expect(exampleLink).toHaveText(/Disappearing Elements/);
    });

    await test.step('Use the browser Back button.', async () => {
      await page.goBack();

      // expect: The browser returns to /disappearing_elements with heading 'Disappearing Elements' visible and the four core links present.
      await expect(page).toHaveURL('/disappearing_elements');
      await expect(
        page.getByRole('heading', { name: 'Disappearing Elements', level: 3 }),
      ).toBeVisible();
      for (const name of ['Home', 'About', 'Contact Us', 'Portfolio']) {
        await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
      }
    });
  });
});
