// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From filter-by-name.spec.ts
test.describe('filter-by-name', () => {
  test.describe('Client-side example filter', () => {
    test('@regression Filter by example name is case-insensitive', async ({ page }) => {
      let items: import('@playwright/test').Locator;
      let visibleItems: import('@playwright/test').Locator;
      let empty: import('@playwright/test').Locator;
      let filterInput: import('@playwright/test').Locator;
      let visibleNames: string[];

      await test.step("Navigate to '/'.", async () => {
        await page.goto('/');
        items = page.locator('#content ul li');
        visibleItems = page.locator('#content ul li:visible');
        empty = page.locator('#example-filter-empty');
        filterInput = page.getByRole('searchbox', { name: 'Filter examples' });

        // expect: All 76 list items are visible and #example-filter-empty is hidden.
        await expect(visibleItems).toHaveCount(76);
        await expect(empty).toBeHidden();
      });

      await test.step("Type 'dropdown' into the Filter examples searchbox.", async () => {
        await filterInput.fill('dropdown');

        // expect: The input value is 'dropdown'.
        await expect(filterInput).toHaveValue('dropdown');

        // expect: Exactly 3 list items are visible: 'Dropdown', 'Custom Dropdown' and 'Multiple Select Dropdown'.
        await expect(visibleItems).toHaveCount(3);
        visibleNames = (await visibleItems.allTextContents()).map((text) => text.trim());
        expect(visibleNames).toHaveLength(3);
        expect(visibleNames).toEqual(
          expect.arrayContaining(['Dropdown', 'Custom Dropdown', 'Multiple Select Dropdown']),
        );

        // expect: The other 73 list items are hidden but still present in the DOM.
        await expect(items).toHaveCount(76);
        await expect(page.locator('#content ul li[hidden]')).toHaveCount(73);
        await expect(page.locator('#content ul li:not([hidden])')).toHaveCount(3);

        // expect: #example-filter-empty remains hidden.
        await expect(empty).toBeHidden();
      });

      await test.step("Replace the value with 'DROPDOWN'.", async () => {
        await filterInput.fill('DROPDOWN');

        // expect: The same 3 items are visible, proving matching is case-insensitive.
        await expect(visibleItems).toHaveCount(3);
        expect((await visibleItems.allTextContents()).map((text) => text.trim())).toEqual(
          visibleNames,
        );

        // expect: All 76 li elements are still present in the DOM.
        await expect(items).toHaveCount(76);
      });
    });
  });
});

// From filter-clear.spec.ts
test.describe('filter-clear', () => {
  test.describe('Client-side example filter', () => {
    test('@regression Clearing the filter restores all examples', async ({ page }) => {
      await page.goto('/');
      const visibleItems = page.locator('#content ul li:visible');
      const empty = page.locator('#example-filter-empty');
      const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });

      await test.step("Navigate to '/' and type 'zzzz' so the empty state is shown.", async () => {
        await filterInput.fill('zzzz');

        // expect: Zero items are visible and #example-filter-empty is visible.
        await expect(visibleItems).toHaveCount(0);
        await expect(empty).toBeVisible();
      });

      await test.step("Clear the input with fill('').", async () => {
        await filterInput.fill('');

        // expect: The input value is empty.
        await expect(filterInput).toHaveValue('');

        // expect: All 76 items are visible and #example-filter-empty is hidden.
        await expect(visibleItems).toHaveCount(76);
        await expect(empty).toBeHidden();
      });

      await test.step('Type three spaces into the input.', async () => {
        await filterInput.fill('   ');

        // expect: Whitespace-only input is treated as empty: all 76 items remain visible and the empty message stays hidden.
        await expect(visibleItems).toHaveCount(76);
        await expect(empty).toBeHidden();
      });

      await test.step("Type 'zzzz' again, then press Escape while the input is focused.", async () => {
        await filterInput.fill('zzzz');
        await expect(filterInput).toHaveValue('zzzz');
        await filterInput.press('Escape');

        // expect: Chromium clears the search input natively: the value becomes empty.
        await expect(filterInput).toHaveValue('');

        // expect: All 76 items are visible and #example-filter-empty is hidden.
        await expect(visibleItems).toHaveCount(76);
        await expect(empty).toBeHidden();
      });
    });
  });
});

// From filter-description-substring.spec.ts
test.describe('filter-description-substring', () => {
  test.describe('Client-side example filter', () => {
    test('@regression Filter matches descriptions and literal substrings, not URLs', async ({
      page,
    }) => {
      let visibleItems: import('@playwright/test').Locator;
      let empty: import('@playwright/test').Locator;
      let filterInput: import('@playwright/test').Locator;

      await test.step("Navigate to '/' and type 'scanners' into the filter.", async () => {
        await page.goto('/');
        visibleItems = page.locator('#content ul li:visible');
        empty = page.locator('#example-filter-empty');
        filterInput = page.getByRole('searchbox', { name: 'Filter examples' });
        await filterInput.fill('scanners');

        // expect: Exactly one item is visible: 'Accessibility Issues'.
        await expect(visibleItems).toHaveCount(1);
        await expect(visibleItems.first().locator('a')).toHaveText('Accessibility Issues');

        // expect: It matches because its data-description contains 'scanners' even though its name does not.
        await expect(visibleItems.first()).toHaveAttribute('data-description', /scanners/i);
        expect((await visibleItems.first().locator('a').textContent()) ?? '').not.toMatch(
          /scanners/i,
        );
      });

      await test.step("Replace the value with 'AXE'.", async () => {
        await filterInput.fill('AXE');

        // expect: The same single item 'Accessibility Issues' is visible (case-insensitive description match).
        await expect(visibleItems).toHaveCount(1);
        await expect(visibleItems.first().locator('a')).toHaveText('Accessibility Issues');
        await expect(visibleItems.first()).toHaveAttribute('data-description', /axe/i);
      });

      await test.step("Replace the value with 'a/b'.", async () => {
        await filterInput.fill('a/b');

        // expect: Exactly one item is visible: 'A/B Testing'.
        await expect(visibleItems).toHaveCount(1);
        await expect(visibleItems.first().locator('a')).toHaveText('A/B Testing');

        // expect: The slash is treated as a literal character, not as a regular expression.
        // If 'a/b' were treated as a regex, items containing 'a' or 'b' would match; only 'A/B Testing' does.
        expect((await visibleItems.first().locator('a').textContent()) ?? '').toContain('/');
      });

      await test.step("Replace the value with 'shadowdom'.", async () => {
        await filterInput.fill('shadowdom');

        // expect: No items are visible and #example-filter-empty is shown, because URL slugs and href values are not searched.
        await expect(visibleItems).toHaveCount(0);
        await expect(empty).toBeVisible();
      });

      await test.step("Replace the value with 'shadow dom'.", async () => {
        await filterInput.fill('shadow dom');

        // expect: Exactly 3 items are visible: 'Advanced Iframes', 'Advanced Shadow DOM' and 'Shadow DOM' (the Advanced Iframes description also contains 'shadow DOM').
        await expect(visibleItems).toHaveCount(3);
        const visibleNames = (await visibleItems.allTextContents()).map((text) => text.trim());
        expect(visibleNames).toHaveLength(3);
        expect(visibleNames).toEqual(
          expect.arrayContaining(['Advanced Iframes', 'Advanced Shadow DOM', 'Shadow DOM']),
        );
      });
    });
  });
});

// From filter-empty-state.spec.ts
test.describe('filter-empty-state', () => {
  test.describe('Client-side example filter', () => {
    test('@regression No matches shows the empty-state message', async ({ page }) => {
      await page.goto('/');
      const items = page.locator('#content ul li');
      const visibleItems = page.locator('#content ul li:visible');
      const empty = page.locator('#example-filter-empty');
      const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });

      await test.step("Navigate to '/' and type 'zzzz' into the filter.", async () => {
        await filterInput.fill('zzzz');

        // expect: The input value is 'zzzz'.
        await expect(filterInput).toHaveValue('zzzz');

        // expect: All 76 li elements are hidden and zero list items are visible.
        await expect(items).toHaveCount(76);
        await expect(page.locator('#content ul li[hidden]')).toHaveCount(76);
        await expect(visibleItems).toHaveCount(0);

        // expect: #example-filter-empty is visible and its text is exactly 'No examples match.'.
        await expect(empty).toBeVisible();
        expect((await empty.textContent())?.trim()).toBe('No examples match.');

        // expect: The hidden attribute has been removed from #example-filter-empty.
        await expect(empty).not.toHaveAttribute('hidden');
      });

      await test.step("Replace the value with 'file'.", async () => {
        await filterInput.fill('file');

        // expect: Exactly 4 items are visible: 'File Download', 'File Upload', 'Modern File Download' and 'Secure File Download'.
        await expect(visibleItems).toHaveCount(4);
        const visibleNames = (await visibleItems.allTextContents()).map((text) => text.trim());
        expect(visibleNames).toHaveLength(4);
        expect(visibleNames).toEqual(
          expect.arrayContaining([
            'File Download',
            'File Upload',
            'Modern File Download',
            'Secure File Download',
          ]),
        );

        // expect: #example-filter-empty is hidden again.
        await expect(empty).toBeHidden();
      });
    });
  });
});

// From filter-multi-word.spec.ts
test.describe('filter-multi-word', () => {
  test.describe('Client-side example filter', () => {
    test('@regression Multi-word filter requires every word', async ({ page }) => {
      let visibleItems: import('@playwright/test').Locator;
      let empty: import('@playwright/test').Locator;
      let filterInput: import('@playwright/test').Locator;

      await test.step("Navigate to '/' and type 'file download'.", async () => {
        await page.goto('/');
        visibleItems = page.locator('#content ul li:visible');
        empty = page.locator('#example-filter-empty');
        filterInput = page.getByRole('searchbox', { name: 'Filter examples' });
        await filterInput.fill('file download');

        // expect: Exactly 3 items are visible: 'File Download', 'Modern File Download' and 'Secure File Download'.
        await expect(visibleItems).toHaveCount(3);
        const fileDownloadNames = (await visibleItems.allTextContents()).map((text) => text.trim());
        expect(fileDownloadNames).toHaveLength(3);
        expect(fileDownloadNames).toEqual(
          expect.arrayContaining(['File Download', 'Modern File Download', 'Secure File Download']),
        );

        // expect: #example-filter-empty is hidden.
        await expect(empty).toBeHidden();
      });

      await test.step("Replace the value with 'auth admin'.", async () => {
        await filterInput.fill('auth admin');

        // expect: Exactly 2 items are visible: 'Basic Auth' and 'Digest Authentication'.
        await expect(visibleItems).toHaveCount(2);
        const authNames = (await visibleItems.allTextContents()).map((text) =>
          text.replace(/\s+/g, ' ').trim(),
        );
        expect(authNames).toHaveLength(2);
        expect(authNames.some((name) => name.startsWith('Basic Auth'))).toBe(true);
        expect(authNames.some((name) => name.startsWith('Digest Authentication'))).toBe(true);

        // expect: Both match because their descriptions contain 'admin' as well as 'auth'.
        const authTitles = await visibleItems.evaluateAll((els) =>
          els.map((el) => el.getAttribute('title') ?? ''),
        );
        expect(authTitles).toHaveLength(2);
        for (const title of authTitles) {
          expect(title).toMatch(/auth/i);
          expect(title).toMatch(/admin/i);
        }
      });

      await test.step("Replace the value with 'auth zzzz'.", async () => {
        await filterInput.fill('auth zzzz');

        // expect: No items are visible because one word has no match (AND semantics).
        await expect(visibleItems).toHaveCount(0);

        // expect: #example-filter-empty is visible with text 'No examples match.'.
        await expect(empty).toBeVisible();
        await expect(empty).toHaveText('No examples match.');
      });
    });
  });
});

// From filter-reload-enter.spec.ts
test.describe('filter-reload-enter', () => {
  test.describe('Client-side example filter', () => {
    test('@regression Filter does not submit and resets on reload', async ({ page }) => {
      await page.goto('/');
      const visibleItems = page.locator('#content ul li:visible');
      const empty = page.locator('#example-filter-empty');
      const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });

      let visibleNames: string[];

      await test.step("Navigate to '/' and type 'auth' into the filter.", async () => {
        await filterInput.fill('auth');

        // expect: Exactly 4 items are visible: 'Basic Auth', 'Digest Authentication', 'Form Authentication' and 'Secure File Download'.
        await expect(visibleItems).toHaveCount(4);
        visibleNames = (await visibleItems.allTextContents()).map((text) => text.trim());
        expect(visibleNames).toHaveLength(4);
        expect(visibleNames).toEqual(
          expect.arrayContaining([
            'Basic Auth (user and pass: admin)',
            'Digest Authentication (user and pass: admin)',
            'Form Authentication',
            'Secure File Download',
          ]),
        );
      });

      await test.step('Press Enter in the filter input.', async () => {
        const urlBeforeEnter = page.url();
        await filterInput.press('Enter');

        // expect: The URL is still https://the-internet.herokuapp.com/ with no query string or hash.
        await expect(page).toHaveURL('/');
        expect(page.url()).toBe(urlBeforeEnter);

        // expect: No navigation occurs and the same 4 items remain visible.
        await expect(visibleItems).toHaveCount(4);
        expect((await visibleItems.allTextContents()).map((text) => text.trim())).toEqual(
          visibleNames,
        );
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: The filter input is empty.
        await expect(filterInput).toHaveValue('');

        // expect: All 76 items are visible and #example-filter-empty is hidden.
        await expect(visibleItems).toHaveCount(76);
        await expect(empty).toBeHidden();
      });
    });
  });
});

// From filtered-navigation.spec.ts
test.describe('filtered-navigation', () => {
  test.describe('Filtered navigation', () => {
    test('@regression Open an example from the filtered list', async ({ page }) => {
      await test.step("Navigate to '/' and type 'A/B' into the filter.", async () => {
        await page.goto('/');
        const visibleItems = page.locator('#content ul li:visible');
        const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });
        await filterInput.fill('A/B');

        // expect: Exactly one item is visible: 'A/B Testing'.
        await expect(visibleItems).toHaveCount(1);
        expect((await visibleItems.first().textContent())?.trim()).toBe('A/B Testing');
      });

      await test.step("Click the visible 'A/B Testing' link.", async () => {
        await page.getByRole('link', { name: 'A/B Testing' }).click();

        // expect: The URL becomes https://the-internet.herokuapp.com/abtest.
        await expect(page).toHaveURL('/abtest');

        // expect: The A/B Testing page loads and shows an H3 whose text is 'A/B Test Control' or 'A/B Test Variation 1' (or the baseline 'No A/B Test' if the experiment script is unavailable).
        await expect(
          page.getByRole('heading', {
            level: 3,
            name: /^(A\/B Test Control|A\/B Test Variation 1|No A\/B Test)$/,
          }),
        ).toBeVisible();
      });

      await test.step('Go back in the browser history.', async () => {
        await page.goBack();

        // expect: The URL is https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: The H1 'Welcome to the-internet' and the 76-item example list are present.
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();
        await expect(page.locator('#content ul li')).toHaveCount(76);
      });
    });
  });
});

// From header-footer-links.spec.ts
test.describe('header-footer-links', () => {
  test.describe('Page structure and shared navigation', () => {
    test('@regression Home link and footer links', async ({ page }) => {
      let homeLink: import('@playwright/test').Locator;
      let elementalLink: import('@playwright/test').Locator;
      let sauceLink: import('@playwright/test').Locator;

      await test.step("Navigate to '/'.", async () => {
        await page.goto('/');
        homeLink = page.getByRole('link', { name: 'The Internet: home', exact: true });

        // expect: The home link has href '/' and aria-label 'The Internet: home'.
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

        // expect: The footer with role 'contentinfo' is visible and contains links 'Elemental Selenium' and 'Sauce Labs'.
        const footer = page.getByRole('contentinfo');
        await expect(footer).toBeVisible();
        elementalLink = footer.getByRole('link', { name: 'Elemental Selenium', exact: true });
        sauceLink = footer.getByRole('link', { name: 'Sauce Labs', exact: true });
        await expect(elementalLink).toBeVisible();
        await expect(sauceLink).toBeVisible();
      });

      await test.step('Inspect the footer link attributes.', async () => {
        // expect: The 'Elemental Selenium' link has href 'https://elementalselenium.com/' and target '_blank'.
        await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
        await expect(elementalLink).toHaveAttribute('target', '_blank');

        // expect: The 'Sauce Labs' link has href 'https://saucelabs.com/' and target '_blank'.
        await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
        await expect(sauceLink).toHaveAttribute('target', '_blank');
      });

      await test.step("Click the home link (aria-label 'The Internet: home').", async () => {
        await homeLink.click();

        // expect: The browser stays at the site root https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: The H1 'Welcome to the-internet' and the example list are still visible.
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();
        await expect(page.locator('#content ul li:visible')).toHaveCount(76);
      });
    });
  });
});

// From page-structure.spec.ts
test.describe('page-structure', () => {
  test.describe('Page structure and shared navigation', () => {
    test('@regression Initial page structure and example list', async ({ page }) => {
      let list: import('@playwright/test').Locator;

      await test.step("Navigate to https://the-internet.herokuapp.com/ (baseURL + '/').", async () => {
        await page.goto('/');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 1 'Welcome to the-internet' and heading level 2 'Available Examples' are visible.
        const h1 = page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' });
        const h2 = page.getByRole('heading', { level: 2, name: 'Available Examples' });
        await expect(h1).toBeVisible();
        await expect(h2).toBeVisible();

        // expect: The Filter examples label, the searchbox #example-filter and the H2 are visible above the list.
        const filterLabel = page.locator('label[for="example-filter"]');
        const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });
        list = page.locator('#content ul');
        await expect(filterLabel).toBeVisible();
        await expect(filterLabel).toHaveText('Filter examples');
        await expect(filterInput).toBeVisible();
        await expect(h2).toBeVisible();
        await expect(list).toHaveCount(1);
        const h2Box = await h2.boundingBox();
        const filterBox = await page.locator('#example-filter-box').boundingBox();
        const listBox = await list.boundingBox();
        expect(h2Box).not.toBeNull();
        expect(filterBox).not.toBeNull();
        expect(listBox).not.toBeNull();
        expect(h2Box!.y).toBeLessThan(listBox!.y);
        expect(filterBox!.y).toBeLessThan(listBox!.y);

        // expect: The searchbox has type 'search', placeholder 'Type a name or a word from the description', autocomplete 'off' and an empty value.
        await expect(filterInput).toHaveAttribute('id', 'example-filter');
        await expect(filterInput).toHaveAttribute('type', 'search');
        await expect(filterInput).toHaveAttribute(
          'placeholder',
          'Type a name or a word from the description',
        );
        await expect(filterInput).toHaveAttribute('autocomplete', 'off');
        await expect(filterInput).toHaveValue('');

        // expect: #example-filter-empty exists with text 'No examples match.' and is hidden.
        const empty = page.locator('#example-filter-empty');
        await expect(empty).toBeAttached();
        await expect(empty).toHaveText('No examples match.');
        await expect(empty).toBeHidden();
        await expect(empty).toHaveAttribute('hidden', '');
      });

      await test.step('Count the example list items and inspect the first item.', async () => {
        const items = list.locator('li');

        // expect: The ul following the H2 contains exactly 76 li elements.
        await expect(items).toHaveCount(76);

        // expect: Every li contains exactly one anchor and has non-empty title and data-description attributes.
        const itemDetails = await items.evaluateAll((els) =>
          els.map((li) => ({
            anchors: li.querySelectorAll('a').length,
            title: li.getAttribute('title'),
            description: li.getAttribute('data-description'),
          })),
        );
        expect(itemDetails).toHaveLength(76);
        for (const item of itemDetails) {
          expect(item.anchors).toBe(1);
          expect(item.title?.trim()).toBeTruthy();
          expect(item.description?.trim()).toBeTruthy();
        }

        // expect: The first li is 'A/B Testing' and its link href is '/abtest'.
        const firstItem = items.first();
        expect((await firstItem.getAttribute('title'))?.startsWith('A/B Testing')).toBe(true);
        const firstLink = firstItem.locator('a');
        await expect(firstLink).toHaveText('A/B Testing');
        await expect(firstLink).toHaveAttribute('href', '/abtest');

        // expect: The list contains the 'Advanced Iframes', 'Advanced Shadow DOM' and 'Accessibility Issues' entries with links to /iframes_advanced, /shadowdom_advanced and /accessibility_issues.
        for (const [name, href] of [
          ['Advanced Iframes', '/iframes_advanced'],
          ['Advanced Shadow DOM', '/shadowdom_advanced'],
          ['Accessibility Issues', '/accessibility_issues'],
        ] as const) {
          const link = list.getByRole('link', { name, exact: true });
          await expect(link).toHaveCount(1);
          await expect(link).toHaveAttribute('href', href);
        }
      });

      await test.step('Inspect the shared header, skip link and footer.', async () => {
        // expect: The first focusable element is the 'Skip to content' link with href '#content'.
        const firstFocusable = await page.evaluate(() => {
          const selector = 'a[href], button, input, select, textarea, [tabindex]';
          const candidates = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(
            (el) => {
              if ((el as HTMLButtonElement).disabled) return false;
              if (el.tabIndex < 0) return false;
              const style = window.getComputedStyle(el);
              return style.display !== 'none' && style.visibility !== 'hidden';
            },
          );
          const first = candidates[0];
          return first
            ? {
                tag: first.tagName,
                text: (first.textContent ?? '').trim(),
                href: first.getAttribute('href'),
                className: first.className,
              }
            : null;
        });
        expect(firstFocusable).toEqual({
          tag: 'A',
          text: 'Skip to content',
          href: '#content',
          className: 'skip-link',
        });

        // expect: The home link has href '/' and aria-label 'The Internet: home'.
        const homeLink = page.getByRole('link', { name: 'The Internet: home', exact: true });
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

        // expect: The footer has role 'contentinfo' and contains 'Elemental Selenium' and 'Sauce Labs' links.
        const footer = page.getByRole('contentinfo');
        await expect(footer).toBeVisible();
        const elementalLink = footer.getByRole('link', { name: 'Elemental Selenium', exact: true });
        const sauceLink = footer.getByRole('link', { name: 'Sauce Labs', exact: true });
        await expect(elementalLink).toBeVisible();
        await expect(sauceLink).toBeVisible();

        // expect: Both footer links have target '_blank' and point to https://elementalselenium.com/ and https://saucelabs.com/.
        await expect(elementalLink).toHaveAttribute('target', '_blank');
        await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
        await expect(sauceLink).toHaveAttribute('target', '_blank');
        await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
      });
    });
  });
});

// From skip-link.spec.ts
test.describe('skip-link', () => {
  test.describe('Page structure and shared navigation', () => {
    test('@regression Skip link appears on focus and jumps to content', async ({ page }) => {
      let skipLink: import('@playwright/test').Locator;

      await test.step("Navigate to '/'.", async () => {
        await page.goto('/');
        skipLink = page.locator('a.skip-link');
        await expect(skipLink).toHaveCount(1);

        // expect: The skip link is present and positioned above the viewport (bounding box top is about -160px; CSS top is -10em), outside the visible viewport.
        await expect(skipLink).toBeAttached();
        const initialBox = await skipLink.boundingBox();
        expect(initialBox).not.toBeNull();
        expect(initialBox!.y).toBeLessThan(0);
        expect(Math.abs(initialBox!.y - -160)).toBeLessThanOrEqual(1);
        expect(initialBox!.y + initialBox!.height).toBeLessThanOrEqual(0);
        expect(await skipLink.evaluate((el) => getComputedStyle(el).top)).toBe('-160px');
      });

      await test.step('Press Tab once from the top of the page.', async () => {
        await page.keyboard.press('Tab');

        // expect: The skip link receives focus and becomes visible at the top of the viewport (top is 16px).
        await expect(skipLink).toBeFocused();
        await expect(skipLink).toBeVisible();
        const focusedBox = await skipLink.boundingBox();
        expect(focusedBox).not.toBeNull();
        expect(focusedBox!.y).toBe(16);
        expect(await skipLink.evaluate((el) => getComputedStyle(el).top)).toBe('16px');

        // expect: The focused element is the anchor with text 'Skip to content'.
        const activeElement = await page.evaluate(() => ({
          tag: document.activeElement?.tagName,
          text: (document.activeElement?.textContent ?? '').trim(),
        }));
        expect(activeElement).toEqual({ tag: 'A', text: 'Skip to content' });
      });

      await test.step('Press Enter to activate the focused skip link.', async () => {
        await page.keyboard.press('Enter');

        // expect: The URL ends with '/#content'.
        await expect(page).toHaveURL('/#content');

        // expect: The page scrolls so that the content region is in view (scrollY is greater than 0).
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

        // expect: The H1 'Welcome to the-internet' is visible and the list is still rendered.
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();
        await expect(page.locator('#content ul li')).toHaveCount(76);
      });
    });
  });
});
