// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Disappearing Elements', () => {
  test('Gallery link appears and disappears across reloads', async ({ page }) => {
    const heading = page.getByRole('heading', { name: 'Disappearing Elements', level: 3 });
    const links = page.locator('#content .example ul li a');
    const coreLinks = ['Home', 'About', 'Contact Us', 'Portfolio'].map((name) =>
      page.getByRole('link', { name, exact: true }),
    );
    const gallery = page.getByRole('link', { name: 'Gallery', exact: true });

    let sawPresent = false;
    let sawAbsent = false;

    const observe = async () => {
      // expect: On every load the four core links 'Home', 'About', 'Contact Us' and 'Portfolio' remain visible.
      await expect(heading).toBeVisible();
      for (const link of coreLinks) {
        await expect(link).toBeVisible();
      }

      // expect: The link count on each load is 4 (Gallery absent) or 5 (Gallery present) and never drops below 4.
      const count = await links.count();
      expect([4, 5]).toContain(count);
      expect(count).toBeGreaterThanOrEqual(4);

      if ((await gallery.count()) > 0) {
        await expect(gallery).toBeVisible();
        sawPresent = true;
      } else {
        sawAbsent = true;
      }
    };

    await test.step("Navigate to /disappearing_elements and record whether the 'Gallery' link is present.", async () => {
      await page.goto('/disappearing_elements');
      await observe();
    });

    await test.step("Reload the page repeatedly (up to 40 reloads) until both states have been observed: at least one load with the 'Galle...", async () => {
      for (let reload = 1; reload <= 40 && !(sawPresent && sawAbsent); reload++) {
        await page.reload();
        await observe();
      }

      // expect: Both states are observed within the bound (each load independently includes Gallery with ~50% probability, so failure is practically impossible).
      expect(sawPresent).toBe(true);
      expect(sawAbsent).toBe(true);
    });
  });
});
