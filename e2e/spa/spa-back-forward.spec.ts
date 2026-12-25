// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Browser Back and Forward traverse SPA views and increment the counter', async ({
    page,
  }) => {
    const nav = page.locator('#spa-nav');

    await test.step("Navigate to https://the-internet.herokuapp.com/spa, then click 'About' and 'Contact'.", async () => {
      await page.goto('/spa');
      await nav.getByRole('link', { name: 'About' }).click();
      await expect(page).toHaveURL('/spa/about');
      await nav.getByRole('link', { name: 'Contact' }).click();

      // expect: URL is /spa/contact, #view-title reads 'Contact',
      // and #page-loads reads 'Page loaded once; views shown without a reload: 2'.
      await expect(page).toHaveURL('/spa/contact');
      await expect(page.locator('#view-title')).toHaveText('Contact');
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 2',
      );
    });

    await test.step('Call page.goBack().', async () => {
      await page.goBack();

      // expect: URL becomes https://the-internet.herokuapp.com/spa/about.
      await expect(page).toHaveURL('/spa/about');

      // expect: #view-title reads 'About' and #view-text reads 'This view was drawn by JavaScript.'.
      await expect(page.locator('#view-title')).toHaveText('About');
      await expect(page.locator('#view-text')).toHaveText('This view was drawn by JavaScript.');

      // expect: #page-loads reads 'Page loaded once; views shown without a reload: 3'.
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 3',
      );

      // expect: About has aria-current="page" and Contact does not.
      await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await expect(nav.getByRole('link', { name: 'Contact' })).not.toHaveAttribute(
        'aria-current',
        /.*/,
      );
    });

    await test.step('Call page.goBack() again.', async () => {
      await page.goBack();

      // expect: URL becomes https://the-internet.herokuapp.com/spa.
      await expect(page).toHaveURL('/spa');

      // expect: #view-title reads 'Home' and #page-loads reads 'Page loaded once; views shown without a reload: 4'.
      await expect(page.locator('#view-title')).toHaveText('Home');
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 4',
      );

      // expect: Home has aria-current="page".
      await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    });

    await test.step('Call page.goForward().', async () => {
      await page.goForward();

      // expect: URL becomes https://the-internet.herokuapp.com/spa/about.
      await expect(page).toHaveURL('/spa/about');

      // expect: #view-title reads 'About' and #page-loads reads 'Page loaded once; views shown without a reload: 5'.
      await expect(page.locator('#view-title')).toHaveText('About');
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 5',
      );

      // expect: About has aria-current="page".
      await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute(
        'aria-current',
        'page',
      );

      // expect: Exactly one h4 exists in #content.
      await expect(page.locator('#content h4')).toHaveCount(1);
    });
  });
});
