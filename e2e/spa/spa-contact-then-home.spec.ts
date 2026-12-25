// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Navigating Contact then Home updates view and counter', async ({ page }) => {
    const nav = page.locator('#spa-nav');

    await test.step('Navigate to https://the-internet.herokuapp.com/spa.', async () => {
      await page.goto('/spa');

      // expect: #view-title reads 'Home' and #page-loads ends with ': 0'.
      await expect(page.locator('#view-title')).toHaveText('Home');
      await expect(page.locator('#page-loads')).toHaveText(
        /Page loaded once; views shown without a reload: 0$/,
      );
    });

    await test.step("Click 'Contact'.", async () => {
      await nav.getByRole('link', { name: 'Contact' }).click();

      // expect: URL is https://the-internet.herokuapp.com/spa/contact.
      await expect(page).toHaveURL('/spa/contact');

      // expect: #view-title reads 'Contact' and #view-text reads 'Write to us at contact@example.com.'.
      await expect(page.locator('#view-title')).toHaveText('Contact');
      await expect(page.locator('#view-text')).toHaveText('Write to us at contact@example.com.');

      // expect: #page-loads reads 'Page loaded once; views shown without a reload: 1'.
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 1',
      );

      // expect: Contact has aria-current="page" and Home does not.
      await expect(nav.getByRole('link', { name: 'Contact' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await expect(nav.getByRole('link', { name: 'Home' })).not.toHaveAttribute(
        'aria-current',
        /.*/,
      );
    });

    await test.step("Click 'Home'.", async () => {
      await nav.getByRole('link', { name: 'Home' }).click();

      // expect: URL returns to https://the-internet.herokuapp.com/spa.
      await expect(page).toHaveURL('/spa');

      // expect: #view-title reads 'Home' and #view-text reads 'Welcome to the single-page app.'.
      await expect(page.locator('#view-title')).toHaveText('Home');
      await expect(page.locator('#view-text')).toHaveText('Welcome to the single-page app.');

      // expect: #page-loads reads 'Page loaded once; views shown without a reload: 2'.
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 2',
      );

      // expect: Home has aria-current="page" and Contact does not.
      await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
      await expect(nav.getByRole('link', { name: 'Contact' })).not.toHaveAttribute(
        'aria-current',
        /.*/,
      );

      // expect: Exactly one h4 exists in #content.
      await expect(page.locator('#content h4')).toHaveCount(1);
    });
  });
});
