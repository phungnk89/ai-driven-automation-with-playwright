// spec: specs/typos.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page content and typo variants', () => {
  test('Repeated reloads produce both typo and clean variants', async ({ page }) => {
    const CLEAN = "Sometimes you'll see a typo, other times you won't.";
    const TYPO = "Sometimes you'll see a typo, other times you won,t.";
    const MAX_LOADS = 40;

    // 1. Navigate to https://the-internet.herokuapp.com/typos and initialize an empty set of observed variants.
    await page.goto('/typos');
    const heading = page.getByRole('heading', { level: 3, name: 'Typos' });

    // expect: Heading "Typos" is visible.
    await expect(heading).toBeVisible();

    const observed = new Set<'clean' | 'typo'>();
    let loads = 0;

    // 2. Record the variant of the second paragraph (trimmed innerText equals clean or typo constant), then reload the page and repeat, for up to 40 loads in total, stopping early once both "clean" and "typo" have been observed.
    while (loads < MAX_LOADS && !(observed.has('clean') && observed.has('typo'))) {
      if (loads > 0) {
        await page.reload();
      }
      loads += 1;

      const paragraphs = page.locator('#content .example p');
      await expect(paragraphs).toHaveCount(2);
      const text = (await paragraphs.nth(1).innerText()).trim();

      // expect: Every recorded load matches one of the two exact variants (no other text appears).
      expect([CLEAN, TYPO]).toContain(text);

      if (text === CLEAN) {
        observed.add('clean');
      } else {
        observed.add('typo');
      }
    }

    // expect: The number of loads required to see both variants is at most 40.
    expect(loads).toBeLessThanOrEqual(MAX_LOADS);

    // 3. Verify the collected set of variants.
    // expect: "clean" ("Sometimes you'll see a typo, other times you won't.") was observed at least once.
    expect(observed.has('clean')).toBe(true);

    // expect: "typo" ("Sometimes you'll see a typo, other times you won,t.") was observed at least once.
    expect(observed.has('typo')).toBe(true);
  });
});
