// spec: specs/typos.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page content and typo variants', () => {
  test('Page is server-rendered and works with JavaScript disabled', async ({ openPage }) => {
    const FIRST_PARAGRAPH =
      'This example demonstrates a typo being introduced. It does it randomly on each page load.';
    const CLEAN = "Sometimes you'll see a typo, other times you won't.";
    const TYPO = "Sometimes you'll see a typo, other times you won,t.";

    let paragraphs: import('@playwright/test').Locator;

    await test.step('Open a fresh browser context with JavaScript disabled and navigate to https://the-internet.herokuapp.com/typos.', async () => {
      const { page } = await openPage({ javaScriptEnabled: false });
      await page.goto('/typos');

      // expect: Page loads with heading level 3 "Typos" visible.
      const heading = page.getByRole('heading', { level: 3, name: 'Typos' });
      await expect(heading).toBeVisible();

      // expect: `#content .example p` count is 2.
      paragraphs = page.locator('#content .example p');
      await expect(paragraphs).toHaveCount(2);

      // expect: The first paragraph text is exactly "This example demonstrates a typo being introduced. It does it randomly on each page load.".
      expect((await paragraphs.first().innerText()).trim()).toBe(FIRST_PARAGRAPH);
    });

    await test.step('Read the second paragraph (trimmed innerText).', async () => {
      const secondParagraph = paragraphs.nth(1);
      const secondText = (await secondParagraph.innerText()).trim();

      // expect: It matches one of the two exact variants (clean or typo).
      expect([CLEAN, TYPO]).toContain(secondText);

      // expect: The sentence is fully rendered without any client-side script execution.
      await expect(secondParagraph).toBeVisible();
      expect(secondText).toBe(secondText.trim());
      expect(secondText).toMatch(/^Sometimes you'll see a typo, other times you won(?:'|,)t\.$/);
    });
  });
});
