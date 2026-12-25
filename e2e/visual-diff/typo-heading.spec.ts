// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant controls and single-change variants', () => {
  test('Typo in heading variant and invalid values', async ({ page }) => {
    const activeChanges = page.locator('#active-changes');
    const title = page.locator('#card-title');
    const text = page.locator('#card-text');

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff.', async () => {
      await page.goto('/visual_diff');

      // expect: `#card-title` text is "Sign up for our newsletter".
      await expect(title).toHaveText('Sign up for our newsletter');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?typo=true.', async () => {
      await page.goto('/visual_diff?typo=true');

      // expect: `#active-changes` text is "Changes: typo".
      await expect(activeChanges).toHaveText('Changes: typo');

      // expect: `#card-title` (still an H4) text is "Sign up for our newsleter" (missing the "t" in "newsletter").
      expect(await title.evaluate((el) => el.tagName)).toBe('H4');
      await expect(title).toHaveText('Sign up for our newsleter');

      // expect: Page heading level 3 remains "Visual Differences" (only the card heading is affected).
      await expect(
        page.getByRole('heading', { name: 'Visual Differences', level: 3 }),
      ).toBeVisible();

      // expect: `#card-text` remains "One email a month with new examples. No spam.".
      await expect(text).toHaveText('One email a month with new examples. No spam.');
    });

    await test.step('For each value in ["false", "1", "yes", "TRUE"], navigate to `https://the-internet.herokuapp.com/visual_diff?typo=<va...', async () => {
      for (const value of ['false', '1', 'yes', 'TRUE']) {
        await page.goto(`/visual_diff?typo=${encodeURIComponent(value)}`);

        // expect: For each, `#active-changes` text is "Changes: none" and `#card-title` text is "Sign up for our newsletter".
        await expect(activeChanges).toHaveText('Changes: none');
        await expect(title).toHaveText('Sign up for our newsletter');
      }
    });
  });
});
