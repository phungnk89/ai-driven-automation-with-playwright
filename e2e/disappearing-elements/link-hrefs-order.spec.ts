// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Disappearing Elements', () => {
  test('Navigation links have correct hrefs and order', async ({ page }) => {
    let items: { text: string; href: string | null }[];

    await test.step('Navigate to /disappearing_elements and collect the text and href of every link inside the main navigation list.', async () => {
      await page.goto('/disappearing_elements');
      const links = page.locator('#content .example ul li a');
      items = await links.evaluateAll((els) =>
        els.map((el) => ({
          text: el.textContent?.trim() ?? '',
          href: el.getAttribute('href'),
        })),
      );

      // expect: The list has 4 or 5 links.
      expect([4, 5]).toContain(items.length);

      // expect: The first four links are, in order: 'Home' -> '/', 'About' -> '/about/', 'Contact Us' -> '/contact-us/', 'Portfolio' -> '/portfolio/'.
      expect(items.slice(0, 4)).toEqual([
        { text: 'Home', href: '/' },
        { text: 'About', href: '/about/' },
        { text: 'Contact Us', href: '/contact-us/' },
        { text: 'Portfolio', href: '/portfolio/' },
      ]);

      // expect: If a fifth link is present it is 'Gallery' -> '/gallery/'.
      if (items.length === 5) {
        expect(items[4]).toEqual({ text: 'Gallery', href: '/gallery/' });
      }

      // expect: No link has an empty href and no href is duplicated.
      const hrefs = items.map((item) => item.href);
      for (const href of hrefs) {
        expect(href).toBeTruthy();
      }
      expect(new Set(hrefs).size).toBe(hrefs.length);
    });

    await test.step('Assert link visibility.', async () => {
      // expect: 'Home', 'About', 'Contact Us' and 'Portfolio' are all visible and enabled.
      const coreNames = ['Home', 'About', 'Contact Us', 'Portfolio'];
      for (const name of coreNames) {
        const link = page.getByRole('link', { name, exact: true });
        await expect(link).toBeVisible();
        await expect(link).toBeEnabled();
      }

      // expect: If 'Gallery' is present it is visible and enabled.
      if (items.length === 5) {
        const gallery = page.getByRole('link', { name: 'Gallery', exact: true });
        await expect(gallery).toBeVisible();
        await expect(gallery).toBeEnabled();
      }
    });
  });
});
