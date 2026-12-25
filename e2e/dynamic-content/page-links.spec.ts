// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic content behavior', () => {
  test('Header, skip link and footer navigation', async ({ page }) => {
    let homeLink: import('@playwright/test').Locator;

    await test.step('Navigate to /dynamic_content and inspect page links.', async () => {
      await page.goto('/dynamic_content');

      // expect: 'Skip to content' link targets '#content'.
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toBeVisible();
      await expect(skipLink).toHaveAttribute('href', '#content');

      // expect: Header link 'The Internet: home' points to '/'.
      homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', '/');

      // expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });

    await test.step("Click the 'The Internet: home' link.", async () => {
      await homeLink.click();

      // expect: URL becomes https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: The list of examples is visible, including a 'Dynamic Content' link pointing to /dynamic_content.
      await expect(page.locator('ul').first()).toBeVisible();
      const dynamicContentLink = page.locator('a[href="/dynamic_content"]');
      await expect(dynamicContentLink).toBeVisible();
      await expect(dynamicContentLink).toHaveText('Dynamic Content');
    });

    await test.step('Go back to the previous page.', async () => {
      await page.goBack();

      // expect: Page returns to /dynamic_content with heading 'Dynamic Content' and 3 content rows.
      await expect(page).toHaveURL('/dynamic_content');
      await expect(page.getByRole('heading', { name: 'Dynamic Content', level: 3 })).toBeVisible();
      await expect(page.locator('.example #content .row')).toHaveCount(3);
    });
  });
});
