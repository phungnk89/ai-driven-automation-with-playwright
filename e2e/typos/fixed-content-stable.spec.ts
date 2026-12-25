// spec: specs/typos.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page content and typo variants', () => {
  test('Heading and first paragraph remain stable across reloads', async ({ page }) => {
    const FIRST_PARAGRAPH =
      'This example demonstrates a typo being introduced. It does it randomly on each page load.';
    const CLEAN = "Sometimes you'll see a typo, other times you won't.";
    const TYPO = "Sometimes you'll see a typo, other times you won,t.";

    let paragraphs: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/typos and reload the page five times.', async () => {
      await page.goto('/typos');
      const heading = page.getByRole('heading', { level: 3, name: 'Typos' });
      paragraphs = page.locator('#content .example p');

      for (let load = 0; load <= 5; load++) {
        if (load > 0) {
          await page.reload();
        }

        // expect: After every load, heading level 3 text is exactly "Typos".
        await expect(heading).toHaveText('Typos');

        // expect: After every load, the first paragraph text is exactly "This example demonstrates a typo being introduced. It does it randomly on each page load.".
        expect((await paragraphs.first().innerText()).trim()).toBe(FIRST_PARAGRAPH);

        // expect: After every load, `#content .example p` count is exactly 2.
        await expect(paragraphs).toHaveCount(2);
      }
    });

    await test.step('On the final load, inspect both paragraph texts together.', async () => {
      const firstText = (await paragraphs.first().innerText()).trim();
      const secondText = (await paragraphs.nth(1).innerText()).trim();

      // expect: The first paragraph does not contain "won,t" or "won't" (it is unchanged).
      expect(firstText).not.toContain('won,t');
      expect(firstText).not.toContain("won't");

      // expect: Only the second paragraph carries the optional typo, and its trimmed text still matches one of the two known variants.
      expect([CLEAN, TYPO]).toContain(secondText);

      // expect: Footer links remain visible on the loaded page.
      const footer = page.getByRole('contentinfo');
      await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
