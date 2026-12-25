// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Keyboard activation and active-link styling', async ({ page }) => {
    const nav = page.locator('#spa-nav');

    await test.step('Navigate to https://the-internet.herokuapp.com/spa and inspect link styles and ARIA.', async () => {
      await page.goto('/spa');

      // expect: #spa-view has aria-live="polite" and #spa-nav has aria-label 'SPA'.
      await expect(page.locator('#spa-view')).toHaveAttribute('aria-live', 'polite');
      await expect(nav).toHaveAttribute('aria-label', 'SPA');

      // expect: The active link Home has computed font-weight '700' and text-decoration-line 'none'.
      await expect(nav.getByRole('link', { name: 'Home' })).toHaveCSS('font-weight', '700');
      await expect(nav.getByRole('link', { name: 'Home' })).toHaveCSS(
        'text-decoration-line',
        'none',
      );

      // expect: Non-active links About and Contact have computed font-weight '400' and text-decoration-line 'underline'.
      for (const name of ['About', 'Contact']) {
        await expect(nav.getByRole('link', { name })).toHaveCSS('font-weight', '400');
        await expect(nav.getByRole('link', { name })).toHaveCSS(
          'text-decoration-line',
          'underline',
        );
      }
    });

    await test.step("Focus the 'Contact' link with locator.focus() and press Enter.", async () => {
      const contact = nav.getByRole('link', { name: 'Contact' });
      await contact.focus();
      await page.keyboard.press('Enter');

      // expect: URL becomes https://the-internet.herokuapp.com/spa/contact.
      await expect(page).toHaveURL('/spa/contact');

      // expect: #view-title reads 'Contact' and #view-text reads 'Write to us at contact@example.com.'.
      await expect(page.locator('#view-title')).toHaveText('Contact');
      await expect(page.locator('#view-text')).toHaveText('Write to us at contact@example.com.');

      // expect: #page-loads reads 'Page loaded once; views shown without a reload: 1'.
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 1',
      );

      // expect: Contact now has aria-current="page", Home no longer has aria-current, and exactly one h4 exists in #content.
      await expect(contact).toHaveAttribute('aria-current', 'page');
      await expect(nav.getByRole('link', { name: 'Home' })).not.toHaveAttribute(
        'aria-current',
        /.*/,
      );
      await expect(page.locator('#content h4')).toHaveCount(1);

      // expect: Heading 'SPA Routing' and document title 'The Internet' remain unchanged.
      await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();
      await expect(page).toHaveTitle('The Internet');
    });
  });
});
