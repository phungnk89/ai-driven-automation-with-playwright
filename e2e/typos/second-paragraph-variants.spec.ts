// spec: specs/typos.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page content and typo variants', () => {
  test('Second paragraph displays one of two known variants', async ({ page }) => {
    const CLEAN = "Sometimes you'll see a typo, other times you won't.";
    const TYPO = "Sometimes you'll see a typo, other times you won,t.";

    let paragraphs: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/typos.', async () => {
      await page.goto('/typos');

      // expect: Heading level 3 "Typos" is visible and `#content .example p` has count 2.
      const heading = page.getByRole('heading', { level: 3, name: 'Typos' });
      await expect(heading).toBeVisible();
      paragraphs = page.locator('#content .example p');
      await expect(paragraphs).toHaveCount(2);
    });

    await test.step('Read the trimmed innerText of the second paragraph (`#content .example p` nth(1)).', async () => {
      const secondText = (await paragraphs.nth(1).innerText()).trim();

      // expect: The text matches exactly one of these two constants: "Sometimes you'll see a typo, other times you won't." or "Sometimes you'll see a typo, other times you won,t.".
      expect([CLEAN, TYPO]).toContain(secondText);

      // expect: The text matches the regular expression /^Sometimes you'll see a typo, other times you won(?:'|,)t\.$/.
      expect(secondText).toMatch(/^Sometimes you'll see a typo, other times you won(?:'|,)t\.$/);

      // expect: The text starts with "Sometimes you'll see a typo, other times you won" and ends with "t.".
      expect(secondText.startsWith("Sometimes you'll see a typo, other times you won")).toBe(true);
      expect(secondText.endsWith('t.')).toBe(true);

      // expect: Both "won't" and "won,t" never appear in the same load (exactly one of "'" or "," follows "won").
      const hasApostropheForm = secondText.includes("won't");
      const hasCommaForm = secondText.includes('won,t');
      expect(hasApostropheForm && hasCommaForm).toBe(false);
      expect(Number(hasApostropheForm) + Number(hasCommaForm)).toBe(1);
      const afterWon = secondText.charAt(secondText.indexOf('won') + 3);
      expect(["'", ','].filter((c) => c === afterWon)).toHaveLength(1);
    });
  });
});
