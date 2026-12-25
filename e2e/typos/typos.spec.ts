// spec: specs/typos.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From fixed-content-stable.spec.ts
test.describe('fixed-content-stable', () => {
  test.describe('Page content and typo variants', () => {
    test('@regression Heading and first paragraph remain stable across reloads', async ({
      page,
    }) => {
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
});

// From initial-page-structure.spec.ts
test.describe('initial-page-structure', () => {
  test.describe('Page content and typo variants', () => {
    test('@regression Initial page structure and fixed text', async ({ page }) => {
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
});

// From page-navigation-links.spec.ts
test.describe('page-navigation-links', () => {
  test.describe('Page content and typo variants', () => {
    test('@regression Page navigation and footer links', async ({ page }) => {
      let homeLink: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/typos.', async () => {
        await page.goto('/typos');

        // expect: "Skip to content" link targets "#content".
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(skipLink).toHaveAttribute('href', '#content');

        // expect: Header home link has href "/".
        homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toHaveAttribute('href', '/');

        // expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible.
        const footer = page.getByRole('contentinfo');
        const elementalLink = footer.getByRole('link', { name: 'Elemental Selenium' });
        const sauceLink = footer.getByRole('link', { name: 'Sauce Labs' });
        await expect(elementalLink).toBeVisible();
        await expect(sauceLink).toBeVisible();
      });

      await test.step('Click the header home link and wait for navigation.', async () => {
        await homeLink.click();

        // expect: URL becomes https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: The examples index shows a "Typos" link pointing to "/typos".
        const typosLink = page.getByRole('link', { name: 'Typos', exact: true });
        await expect(typosLink).toBeVisible();
        await expect(typosLink).toHaveAttribute('href', '/typos');
      });

      await test.step('Navigate back to the previous page.', async () => {
        await page.goBack();

        // expect: Page returns to https://the-internet.herokuapp.com/typos with heading "Typos" and the two paragraphs visible.
        await expect(page).toHaveURL('/typos');
        const heading = page.getByRole('heading', { level: 3, name: 'Typos' });
        await expect(heading).toBeVisible();
        const paragraphs = page.locator('#content .example p');
        await expect(paragraphs).toHaveCount(2);
        await expect(paragraphs.nth(0)).toBeVisible();
        await expect(paragraphs.nth(1)).toBeVisible();
      });
    });
  });
});

// From reloads-produce-both-variants.spec.ts
test.describe('reloads-produce-both-variants', () => {
  test.describe('Page content and typo variants', () => {
    test('@regression Repeated reloads produce both typo and clean variants', async ({ page }) => {
      const CLEAN = "Sometimes you'll see a typo, other times you won't.";
      const TYPO = "Sometimes you'll see a typo, other times you won,t.";
      const MAX_LOADS = 40;

      let observed: Set<'clean' | 'typo'>;
      let loads: 0;

      await test.step('Navigate to https://the-internet.herokuapp.com/typos and initialize an empty set of observed variants.', async () => {
        await page.goto('/typos');
        const heading = page.getByRole('heading', { level: 3, name: 'Typos' });

        // expect: Heading "Typos" is visible.
        await expect(heading).toBeVisible();

        observed = new Set<'clean' | 'typo'>();
        loads = 0;
      });

      await test.step('Record the variant of the second paragraph (trimmed innerText equals clean or typo constant), then reload the page an...', async () => {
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
      });

      await test.step('Verify the collected set of variants.', async () => {
        // expect: "clean" ("Sometimes you'll see a typo, other times you won't.") was observed at least once.
        expect(observed.has('clean')).toBe(true);

        // expect: "typo" ("Sometimes you'll see a typo, other times you won,t.") was observed at least once.
        expect(observed.has('typo')).toBe(true);
      });
    });
  });
});

// From second-paragraph-variants.spec.ts
test.describe('second-paragraph-variants', () => {
  test.describe('Page content and typo variants', () => {
    test('@regression Second paragraph displays one of two known variants', async ({ page }) => {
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
        expect(secondText.startsWith("Sometimes you'll see a typo, other times you won")).toBe(
          true,
        );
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
});

// From server-rendered-no-js.spec.ts
test.describe('server-rendered-no-js', () => {
  test.describe('Page content and typo variants', () => {
    test('@regression Page is server-rendered and works with JavaScript disabled', async ({
      openPage,
    }) => {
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
});

// From variants-diff-only-apostrophe.spec.ts
test.describe('variants-diff-only-apostrophe', () => {
  test.describe('Page content and typo variants', () => {
    test('@regression Variants differ only at the apostrophe character', async ({ page }) => {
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
});
