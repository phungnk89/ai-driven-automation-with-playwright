// spec: specs/typos.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page content and typo variants', () => {
  test('Initial page structure and fixed text', async ({ page }) => {
    const FIRST_PARAGRAPH =
      'This example demonstrates a typo being introduced. It does it randomly on each page load.';

    let paragraphs: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/typos.', async () => {
      await page.goto('/typos');

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Typos" is visible.
      const heading = page.getByRole('heading', { level: 3, name: 'Typos' });
      await expect(heading).toBeVisible();

      // expect: `#content .example` contains exactly two `p` elements.
      paragraphs = page.locator('#content .example p');
      await expect(paragraphs).toHaveCount(2);
    });

    await test.step('Read the first paragraph (`#content .example p` first).', async () => {
      const firstParagraph = paragraphs.first();

      // expect: Its trimmed text is exactly "This example demonstrates a typo being introduced. It does it randomly on each page load.".
      expect((await firstParagraph.innerText()).trim()).toBe(FIRST_PARAGRAPH);
    });

    await test.step('Inspect the page chrome.', async () => {
      // expect: The "Skip to content" link targets "#content".
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toHaveAttribute('href', '#content');

      // expect: The home link has href "/" and aria-label "The Internet: home".
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible with hrefs "https://elementalselenium.com/" and "https://saucelabs.com/".
      const footer = page.getByRole('contentinfo');
      const elementalLink = footer.getByRole('link', { name: 'Elemental Selenium' });
      const sauceLink = footer.getByRole('link', { name: 'Sauce Labs' });
      await expect(elementalLink).toBeVisible();
      await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
      await expect(sauceLink).toBeVisible();
      await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');

      // expect: `#content .example p` second exists and is visible.
      await expect(paragraphs.nth(1)).toBeVisible();
    });
  });
});
