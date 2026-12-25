// spec: specs/typos.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page content and typo variants', () => {
  test('Variants differ only at the apostrophe character', async ({ page }) => {
    const CLEAN = "Sometimes you'll see a typo, other times you won't.";
    const TYPO = "Sometimes you'll see a typo, other times you won,t.";
    const PREFIX = "Sometimes you'll see a typo, other times you won";

    let text: string;

    await test.step('Navigate to https://the-internet.herokuapp.com/typos and capture the trimmed text of the second paragraph.', async () => {
      await page.goto('/typos');
      const secondParagraph = page.locator('#content .example p').nth(1);
      text = (await secondParagraph.innerText()).trim();

      // expect: The captured text is one of the two known variants.
      expect([CLEAN, TYPO]).toContain(text);
    });

    await test.step('Compute the common prefix up to and including "won" and inspect the following character.', async () => {
      // expect: The text starts with "Sometimes you'll see a typo, other times you won".
      expect(text.startsWith(PREFIX)).toBe(true);

      // expect: The character immediately after "won" is either "'" (clean) or "," (typo).
      const charAfterWon = text.charAt(PREFIX.length);
      expect(["'", ',']).toContain(charAfterWon);

      // expect: The remainder after that character is exactly "t.".
      expect(text.slice(PREFIX.length + 1)).toBe('t.');

      // expect: The captured text has the same length as "Sometimes you'll see a typo, other times you won't." (51 characters).
      expect(text).toHaveLength(CLEAN.length);
      expect(text).toHaveLength(51);
    });

    await test.step('Verify the apostrophe in the first clause is unchanged in both variants.', async () => {
      // expect: The text contains "you'll" (apostrophe) in both the clean and typo forms.
      expect(text).toContain("you'll");
      expect(CLEAN).toContain("you'll");
      expect(TYPO).toContain("you'll");

      // expect: Only one of the two candidate strings matches the captured text.
      const matchingCandidates = [CLEAN, TYPO].filter((candidate) => candidate === text);
      expect(matchingCandidates).toHaveLength(1);
    });
  });
});
