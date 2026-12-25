// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Disappearing Elements', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/disappearing_elements (baseURL + /disappearing_elements).', async () => {
      await page.goto('/disappearing_elements');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Disappearing Elements' is visible.
      await expect(
        page.getByRole('heading', { name: 'Disappearing Elements', level: 3 }),
      ).toBeVisible();

      // expect: Paragraph 'This example demonstrates when elements on a page change by disappearing/reappearing on each page load.' is visible.
      await expect(
        page.getByText(
          'This example demonstrates when elements on a page change by disappearing/reappearing on each page load.',
        ),
      ).toBeVisible();

      // expect: The navigation list is visible and contains the four links 'Home', 'About', 'Contact Us' and 'Portfolio'.
      const navList = page.locator('#content .example ul').first();
      // The list has floated items and no height of its own, so assert it is attached and its links are visible.
      await expect(navList).toBeAttached();
      const links = page.locator('#content .example ul li a');
      const coreLinks = [
        page.getByRole('link', { name: 'Home', exact: true }),
        page.getByRole('link', { name: 'About', exact: true }),
        page.getByRole('link', { name: 'Contact Us', exact: true }),
        page.getByRole('link', { name: 'Portfolio', exact: true }),
      ];
      for (const link of coreLinks) {
        await expect(link).toBeVisible();
      }

      // expect: A 'Gallery' link is either visible or absent (it depends on the load); no other links appear in the list.
      const texts = await links.evaluateAll((els) => els.map((el) => el.textContent?.trim() ?? ''));
      expect([4, 5]).toContain(texts.length);
      const allowed = ['Home', 'About', 'Contact Us', 'Portfolio', 'Gallery'];
      for (const text of texts) {
        expect(allowed).toContain(text);
      }
      expect(texts.slice(0, 4)).toEqual(['Home', 'About', 'Contact Us', 'Portfolio']);
      const gallery = page.getByRole('link', { name: 'Gallery', exact: true });
      if (texts.includes('Gallery')) {
        await expect(gallery).toBeVisible();
      } else {
        await expect(gallery).toHaveCount(0);
      }
    });

    await test.step('Inspect the header and footer links.', async () => {
      // expect: 'Skip to content' link targets '#content'.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
        'href',
        '#content',
      );

      // expect: Home link 'The Internet: home' points to '/'.
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'href',
        '/',
      );

      // expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
