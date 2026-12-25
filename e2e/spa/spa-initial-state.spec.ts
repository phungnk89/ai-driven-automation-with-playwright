// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Initial SPA page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/spa (fresh load).', async () => {
      const response = await page.goto('/spa');

      // expect: Response status is 200 and page title is 'The Internet'.
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'SPA Routing' is visible.
      await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();
    });

    await test.step('Inspect the SPA navigation.', async () => {
      const nav = page.locator('#spa-nav');

      // expect: #spa-nav has aria-label 'SPA'.
      await expect(nav).toHaveAttribute('aria-label', 'SPA');

      // expect: It contains exactly three links: Home with href '/spa' and data-view 'home',
      // About with href '/spa/about' and data-view 'about', Contact with href '/spa/contact' and data-view 'contact'.
      const links = nav.locator('a');
      await expect(links).toHaveCount(3);
      expect(
        await links.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            href: el.getAttribute('href'),
            dataView: el.getAttribute('data-view'),
          })),
        ),
      ).toEqual([
        { text: 'Home', href: '/spa', dataView: 'home' },
        { text: 'About', href: '/spa/about', dataView: 'about' },
        { text: 'Contact', href: '/spa/contact', dataView: 'contact' },
      ]);

      // expect: Home has aria-current="page"; About and Contact do not have aria-current.
      await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
      await expect(nav.getByRole('link', { name: 'About' })).not.toHaveAttribute(
        'aria-current',
        /.*/,
      );
      await expect(nav.getByRole('link', { name: 'Contact' })).not.toHaveAttribute(
        'aria-current',
        /.*/,
      );
    });

    await test.step('Inspect the rendered view and counters.', async () => {
      // expect: #spa-view has aria-live="polite".
      await expect(page.locator('#spa-view')).toHaveAttribute('aria-live', 'polite');

      // expect: #view-title reads 'Home' and #view-text reads 'Welcome to the single-page app.'.
      await expect(page.locator('#view-title')).toHaveText('Home');
      await expect(page.locator('#view-text')).toHaveText('Welcome to the single-page app.');

      // expect: There is exactly one h4 inside #content.
      await expect(page.locator('#content h4')).toHaveCount(1);

      // expect: #page-loads reads 'Page loaded once; views shown without a reload: 0'.
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 0',
      );
    });
  });
});
