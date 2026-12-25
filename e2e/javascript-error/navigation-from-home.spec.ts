// spec: specs/javascript-error.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('JavaScript error page behavior', () => {
  test('Navigating from the home page still triggers the error and renders the page', async ({
    page,
  }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/ (home page) on a fresh page, before attaching the JavaScript-error tr...', async () => {
      await page.goto('/');

      // expect: Heading level 1 'Welcome to the-internet' is visible.
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();

      // expect: Heading level 2 'Available Examples' is visible.
      await expect(
        page.getByRole('heading', { level: 2, name: 'Available Examples' }),
      ).toBeVisible();
    });

    await test.step('Attach a `pageerror` listener, then navigate to https://the-internet.herokuapp.com/javascript_error using `page.goto`...', async () => {
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));
      const response = await page.goto('/javascript_error');
      expect(response).not.toBeNull();
      await expect.poll(() => errors.length).toBe(1);

      // expect: Page URL is https://the-internet.herokuapp.com/javascript_error.
      expect(page.url()).toBe(fullUrl('/javascript_error'));

      // expect: Exactly one pageerror is captured after navigation, with message "Cannot read properties of undefined (reading 'xyz')".
      expect(errors).toHaveLength(1);
      expect(errors[0].message).toBe("Cannot read properties of undefined (reading 'xyz')");

      // expect: Document title is 'Page with JavaScript errors on load'.
      await expect(page).toHaveTitle('Page with JavaScript errors on load');

      // expect: The paragraph 'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.' is visible.
      await expect(page.locator('p')).toBeVisible();
      await expect(page.locator('p')).toHaveText(
        'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
      );

      // expect: The home page's headings are no longer present.
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 2, name: 'Available Examples' })).toHaveCount(
        0,
      );
    });
  });
});
