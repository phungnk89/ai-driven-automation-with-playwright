// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Disappearing Elements', () => {
  test('Gallery link is clickable when present and navigates to its target', async ({ page }) => {
    const gallery = page.getByRole('link', { name: 'Gallery', exact: true });

    await test.step("Navigate to /disappearing_elements and reload (up to 40 times) until the 'Gallery' link is visible.", async () => {
      await page.goto('/disappearing_elements');
      let found = false;
      for (let attempt = 0; attempt <= 40; attempt++) {
        if (attempt > 0) {
          await page.reload();
        }
        if (await gallery.isVisible()) {
          found = true;
          break;
        }
      }
      expect(found).toBe(true);

      // expect: The 'Gallery' link is visible with href '/gallery/'.
      await expect(gallery).toBeVisible();
      await expect(gallery).toHaveAttribute('href', '/gallery/');

      // expect: The four core links are visible alongside it.
      for (const name of ['Home', 'About', 'Contact Us', 'Portfolio']) {
        await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
      }
    });

    await test.step("Click the 'Gallery' link and wait for the navigation.", async () => {
      const responsePromise = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === '/gallery/' &&
          response.request().isNavigationRequest(),
      );
      await gallery.click();
      const response = await responsePromise;

      // expect: The URL becomes https://the-internet.herokuapp.com/gallery/.
      await expect(page).toHaveURL('/gallery/');

      // expect: The response status for the document is 404 and a heading 'Not Found' is displayed (the placeholder page is not implemented in this deployment; the link itself navigates correctly).
      expect(response.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Not Found' })).toBeVisible();
    });
  });
});
