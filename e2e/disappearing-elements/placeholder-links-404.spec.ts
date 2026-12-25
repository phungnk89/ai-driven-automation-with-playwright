// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Disappearing Elements', () => {
  test('Placeholder links About, Contact Us and Portfolio return 404 (negative)', async ({
    page,
  }) => {
    const targets = [
      { name: 'About', path: '/about/' },
      { name: 'Contact Us', path: '/contact-us/' },
      { name: 'Portfolio', path: '/portfolio/' },
    ];
    const heading = page.getByRole('heading', { name: 'Disappearing Elements', level: 3 });

    await test.step('Navigate to /disappearing_elements.', async () => {
      await page.goto('/disappearing_elements');

      // expect: Links 'About', 'Contact Us' and 'Portfolio' are visible.
      for (const { name } of targets) {
        await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
      }
    });

    await test.step('Check each of the targets /about/, /contact-us/ and /portfolio/ by navigating to them (or clicking the links one at a...', async () => {
      for (const { name, path } of targets) {
        const url = fullUrl(path);
        const responsePromise = page.waitForResponse(
          (response) => response.url() === url && response.request().isNavigationRequest(),
        );
        await page.getByRole('link', { name, exact: true }).click();
        const response = await responsePromise;

        // expect: Each target responds with HTTP status 404.
        expect(response.status()).toBe(404);
        await expect(page).toHaveURL(url);

        // expect: Each resulting page shows the heading 'Not Found' (the original example page is not shown).
        await expect(page.getByRole('heading', { name: 'Not Found' })).toBeVisible();
        await expect(heading).toHaveCount(0);

        // 3. Go back to /disappearing_elements after the last 404 page.
        await page.goBack();
        await expect(page).toHaveURL('/disappearing_elements');

        // expect: The page loads again with heading 'Disappearing Elements' and the core navigation links visible.
        await expect(heading).toBeVisible();
        for (const core of ['Home', 'About', 'Contact Us', 'Portfolio']) {
          await expect(page.getByRole('link', { name: core, exact: true })).toBeVisible();
        }
      }
    });
  });
});
