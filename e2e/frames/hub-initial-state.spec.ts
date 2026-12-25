// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Frames hub and navigation', () => {
  test('Frames hub initial state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/frames.', async () => {
      await page.goto('/frames');

      // expect: Page title is 'The Internet' and URL ends with /frames.
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL(/\/frames$/);

      // expect: Heading level 3 'Frames' is visible inside #content.
      const content = page.locator('#content');
      await expect(content.getByRole('heading', { name: 'Frames', level: 3 })).toBeVisible();

      // expect: #content contains exactly two links in order: 'Nested Frames' with href '/nested_frames' and 'iFrame' with href '/iframe'.
      const links = content.locator('a');
      await expect(links).toHaveCount(2);
      expect(
        await links.evaluateAll((els) =>
          els.map((el) => ({ text: el.textContent?.trim(), href: el.getAttribute('href') })),
        ),
      ).toEqual([
        { text: 'Nested Frames', href: '/nested_frames' },
        { text: 'iFrame', href: '/iframe' },
      ]);

      // expect: #flash-messages is empty.
      await expect(page.locator('#flash-messages')).toHaveText('');
      await expect(page.locator('#flash')).toHaveCount(0);
    });

    await test.step('Inspect the document and frame inventory.', async () => {
      // expect: The page contains no iframe or frame elements.
      await expect(page.locator('iframe, frame')).toHaveCount(0);

      // expect: page.frames() has length 1 (only the main frame).
      expect(page.frames()).toHaveLength(1);
      expect(page.frames()[0]).toBe(page.mainFrame());

      // expect: 'Skip to content' links to '#content', the home link has aria-label 'The Internet: home', and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toBeVisible();
      await expect(skipLink).toHaveAttribute('href', '#content');
      const homeLink = page.locator('a.home-link');
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');
      await expect(homeLink).toHaveAttribute('href', '/');
      const footer = page.locator('#page-footer');
      await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
