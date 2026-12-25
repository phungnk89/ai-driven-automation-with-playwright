// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Direct loading each SPA route renders the matching view', async ({ page }) => {
    let response: import('@playwright/test').Response | null;

    await test.step('Navigate directly to https://the-internet.herokuapp.com/spa/about.', async () => {
      response = await page.goto('/spa/about');

      // expect: Response status is 200 and page title is 'The Internet'.
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle('The Internet');

      // expect: URL is https://the-internet.herokuapp.com/spa/about.
      await expect(page).toHaveURL('/spa/about');

      // expect: Heading 'SPA Routing' is visible.
      await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();

      // expect: #view-title reads 'About' and #view-text reads 'This view was drawn by JavaScript.'.
      await expect(page.locator('#view-title')).toHaveText('About');
      await expect(page.locator('#view-text')).toHaveText('This view was drawn by JavaScript.');

      // expect: #page-loads reads 'Page loaded once; views shown without a reload: 0'.
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 0',
      );

      // expect: About has aria-current="page".
      await expect(page.locator('#spa-nav').getByRole('link', { name: 'About' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });

    await test.step('Navigate directly to https://the-internet.herokuapp.com/spa/contact.', async () => {
      response = await page.goto('/spa/contact');

      // expect: Response status is 200.
      expect(response?.status()).toBe(200);

      // expect: #view-title reads 'Contact' and #view-text reads 'Write to us at contact@example.com.'.
      await expect(page.locator('#view-title')).toHaveText('Contact');
      await expect(page.locator('#view-text')).toHaveText('Write to us at contact@example.com.');

      // expect: #page-loads ends with ': 0' and Contact has aria-current="page".
      await expect(page.locator('#page-loads')).toHaveText(
        /Page loaded once; views shown without a reload: 0$/,
      );
      await expect(page.locator('#spa-nav').getByRole('link', { name: 'Contact' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });

    await test.step('Navigate directly to https://the-internet.herokuapp.com/spa.', async () => {
      response = await page.goto('/spa');

      // expect: Response status is 200.
      expect(response?.status()).toBe(200);

      // expect: #view-title reads 'Home' and #view-text reads 'Welcome to the single-page app.'.
      await expect(page.locator('#view-title')).toHaveText('Home');
      await expect(page.locator('#view-text')).toHaveText('Welcome to the single-page app.');

      // expect: #page-loads ends with ': 0' and Home has aria-current="page".
      await expect(page.locator('#page-loads')).toHaveText(
        /Page loaded once; views shown without a reload: 0$/,
      );
      await expect(page.locator('#spa-nav').getByRole('link', { name: 'Home' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });
  });
});
