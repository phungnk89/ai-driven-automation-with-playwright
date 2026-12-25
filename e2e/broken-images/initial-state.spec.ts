// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page Structure and Image Markup', () => {
  test('Initial page structure and headings', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/broken_images.', async () => {
      await page.goto('/broken_images');

      // expect: The page URL is https://the-internet.herokuapp.com/broken_images and the page title is 'The Internet'.
      await expect(page).toHaveURL('/broken_images');
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Broken Images' is visible inside #content.
      await expect(
        page.locator('#content').getByRole('heading', { level: 3, name: 'Broken Images' }),
      ).toBeVisible();

      // expect: The #content region contains no paragraph elements.
      await expect(page.locator('#content p')).toHaveCount(0);

      // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
      await expect(page.getByRole('contentinfo')).toContainText(
        'Powered by Elemental Selenium and Sauce Labs',
      );
    });

    await test.step('Inspect the header and footer links.', async () => {
      // expect: Link 'Skip to content' has href '#content'.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
        'href',
        '#content',
      );

      // expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and target '_blank'.
      const footer = page.getByRole('contentinfo');
      await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toHaveAttribute(
        'href',
        'https://elementalselenium.com/',
      );
      await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toHaveAttribute(
        'target',
        '_blank',
      );

      // expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and target '_blank'.
      await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toHaveAttribute(
        'href',
        'https://saucelabs.com/',
      );
      await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toHaveAttribute(
        'target',
        '_blank',
      );
    });
  });
});
