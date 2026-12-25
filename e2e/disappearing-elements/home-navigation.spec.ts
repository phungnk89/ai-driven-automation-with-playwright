// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Disappearing Elements', () => {
  test('Home link navigates to the examples index', async ({ page }) => {
    // 1. Navigate to /disappearing_elements.
    await page.goto('/disappearing_elements');
    const homeLink = page.getByRole('link', { name: 'Home', exact: true });

    // expect: The 'Home' link with href '/' is visible in the navigation list.
    await expect(homeLink).toBeVisible();
    await expect(homeLink).toHaveAttribute('href', '/');

    // 2. Click the 'Home' link in the navigation list and wait for navigation.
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

    // 3. Use the browser Back button.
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
