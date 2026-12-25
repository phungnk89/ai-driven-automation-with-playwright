// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Disappearing Elements', () => {
  test('Repeated reloads never drop core links or duplicate items', async ({ page }) => {
    const heading = page.getByRole('heading', { name: 'Disappearing Elements', level: 3 });
    const links = page.locator('#content .example ul li a');
    const core = [
      { name: 'Home', href: '/' },
      { name: 'About', href: '/about/' },
      { name: 'Contact Us', href: '/contact-us/' },
      { name: 'Portfolio', href: '/portfolio/' },
    ];

    const verifyList = async () => {
      // expect: After every reload the four core links 'Home', 'About', 'Contact Us' and 'Portfolio' are visible with their correct hrefs.
      for (const { name, href } of core) {
        const link = page.getByRole('link', { name, exact: true });
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('href', href);
      }

      const items = await links.evaluateAll((els) =>
        els.map((el) => ({
          text: el.textContent?.trim() ?? '',
          href: el.getAttribute('href'),
        })),
      );

      // expect: After every reload the list contains either 4 links (no Gallery) or 5 links (Gallery last).
      expect([4, 5]).toContain(items.length);
      if (items.length === 5) {
        expect(items[4]).toEqual({ text: 'Gallery', href: '/gallery/' });
      }

      // expect: No duplicate links appear and link texts are unique on every load.
      const texts = items.map((item) => item.text);
      const hrefs = items.map((item) => item.href);
      expect(new Set(texts).size).toBe(texts.length);
      expect(new Set(hrefs).size).toBe(hrefs.length);
    };

    await test.step('Navigate to /disappearing_elements.', async () => {
      await page.goto('/disappearing_elements');

      // expect: Heading 'Disappearing Elements' is visible and the four core links are present.
      await expect(heading).toBeVisible();
      await verifyList();
    });

    await test.step('Reload the page 10 times, inspecting the navigation list after each reload.', async () => {
      for (let i = 0; i < 10; i++) {
        await page.reload();
        await expect(heading).toBeVisible();
        await verifyList();
      }
    });
  });
});
