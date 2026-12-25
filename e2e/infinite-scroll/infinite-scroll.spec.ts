// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { trackRequests } from '../../utils/requestTracker';
import { fullUrl } from '../../data/urls';

// From bottom-scroll-appends-row.spec.ts
test.describe('bottom-scroll-appends-row', () => {
  test.describe('Scroll-triggered loading', () => {
    test('@regression Scrolling to the bottom appends one row and loads the next page', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      let rows: import('@playwright/test').Locator;
      let nextLink: import('@playwright/test').Locator;
      let baselineHeight: number;

      await test.step("Navigate to /infinite_scroll and wait for the settled baseline (2 `.jscroll-added` rows, next href '/infinite_scroll/...", async () => {
        await page.goto('/infinite_scroll');
        rows = page.locator('.jscroll-added');
        nextLink = page.locator('.jscroll-next-parent a');
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: Baseline rows = 2 and next href = '/infinite_scroll/3'.
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        baselineHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      });

      await test.step("Attach a request listener for URLs containing '/infinite_scroll/' and scroll to the bottom with `window.scrollTo(0, d...", async () => {
        const tracker = trackRequests(page, '/infinite_scroll/');
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

        // expect: jscroll requests exactly '/infinite_scroll/3'.
        await expect.poll(() => tracker.count).toBe(1);
        expect(tracker.urls[0]).toMatch(/\/infinite_scroll\/3$/);

        // expect: `.jscroll-added` count becomes 3.
        await expect(rows).toHaveCount(3);

        // expect: The hidden next link href becomes '/infinite_scroll/4'.
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/4');

        // expect: The new last row has text longer than 1000 characters and begins with a `<br>`.
        const lastRowInfo = await rows.last().evaluate((el) => ({
          beginsWithBr: el.firstElementChild?.tagName === 'BR' || el.firstChild?.nodeName === 'BR',
          textLength: (el.textContent ?? '').trim().length,
        }));
        expect(lastRowInfo.beginsWithBr).toBe(true);
        expect(lastRowInfo.textLength).toBeGreaterThan(1000);

        // expect: Document scrollHeight grows by roughly 400–416 px relative to the baseline (observed 1107 → 1507).
        const grownHeight = await page.evaluate(() => document.documentElement.scrollHeight);
        const delta = grownHeight - baselineHeight;
        expect(delta).toBeGreaterThanOrEqual(370);
        expect(delta).toBeLessThanOrEqual(430);

        // expect: Page URL stays https://the-internet.herokuapp.com/infinite_scroll with no page navigation or hash change.
        expect(page.url()).toBe(fullUrl('/infinite_scroll'));
      });
    });
  });
});

// From direct-fragment-urls.spec.ts
test.describe('direct-fragment-urls', () => {
  test.describe('Hidden link and direct fragment URLs', () => {
    test('@regression Direct fragment URLs render bare next-page fragments', async ({ page }) => {
      await test.step('Navigate directly to https://the-internet.herokuapp.com/infinite_scroll/1.', async () => {
        const response1 = await page.goto('/infinite_scroll/1');
        expect(response1).not.toBeNull();

        // expect: Response status is 200 with content-type 'text/html;charset=utf-8'.
        expect(response1!.status()).toBe(200);
        expect(response1!.headers()['content-type']).toContain('text/html;charset=utf-8');

        // expect: Page URL is https://the-internet.herokuapp.com/infinite_scroll/1 and document title is empty (not 'The Internet').
        expect(page.url()).toBe(fullUrl('/infinite_scroll/1'));
        await expect(page).toHaveTitle('');

        // expect: No heading (h3), no `.scroll` container and no `.jscroll-inner` exists.
        await expect(page.locator('h3')).toHaveCount(0);
        await expect(page.locator('.scroll')).toHaveCount(0);
        await expect(page.locator('.jscroll-inner')).toHaveCount(0);

        // expect: The body contains a `<br>` followed by lorem text (body text longer than 1000 characters) and exactly one link, 'next page', with href '/infinite_scroll/2'.
        const fragment1 = await page.evaluate(() => ({
          startsWithBr: document.body.innerHTML.trimStart().startsWith('<br>'),
          bodyTextLength: (document.body.textContent ?? '').trim().length,
          links: Array.from(document.querySelectorAll('a')).map((a) => ({
            text: (a.textContent ?? '').trim(),
            href: a.getAttribute('href'),
          })),
        }));
        expect(fragment1.startsWithBr).toBe(true);
        expect(fragment1.bodyTextLength).toBeGreaterThan(1000);
        expect(fragment1.links).toEqual([{ text: 'next page', href: '/infinite_scroll/2' }]);
      });

      await test.step('Navigate directly to https://the-internet.herokuapp.com/infinite_scroll/2.', async () => {
        const response2 = await page.goto('/infinite_scroll/2');
        expect(response2).not.toBeNull();

        // expect: Response status is 200, document title is empty, and no `.scroll` container exists.
        expect(response2!.status()).toBe(200);
        await expect(page).toHaveTitle('');
        await expect(page.locator('.scroll')).toHaveCount(0);

        // expect: The single link 'next page' has href '/infinite_scroll/3'.
        const links2 = await page
          .locator('a')
          .evaluateAll((els) =>
            els.map((a) => ({ text: (a.textContent ?? '').trim(), href: a.getAttribute('href') })),
          );
        expect(links2).toEqual([{ text: 'next page', href: '/infinite_scroll/3' }]);
      });

      await test.step('Request https://the-internet.herokuapp.com/infinite_scroll/15 via the browser context request API.', async () => {
        const response15 = await page.context().request.get('/infinite_scroll/15');

        // expect: Status is 200 and the returned HTML still ends with a link to '/infinite_scroll/16' (fragments keep incrementing; no terminal page is reached in normal use).
        expect(response15.status()).toBe(200);
        const html15 = await response15.text();
        expect(html15).toMatch(/<a href=['"]\/infinite_scroll\/16['"]>next page<\/a>\s*$/);
      });
    });
  });
});

// From hidden-next-link.spec.ts
test.describe('hidden-next-link', () => {
  test.describe('Hidden link and direct fragment URLs', () => {
    test('@regression Hidden next-page link is not actionable through roles', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      let rows: import('@playwright/test').Locator;
      let nextLink: import('@playwright/test').Locator;
      let nextParent: import('@playwright/test').Locator;

      await test.step('Navigate to /infinite_scroll and wait for the settled baseline. Inspect `.jscroll-next-parent`.', async () => {
        await page.goto('/infinite_scroll');
        rows = page.locator('.jscroll-added');
        nextLink = page.locator('.jscroll-next-parent a');
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');
        nextParent = page.locator('.jscroll-next-parent');
        await expect(nextParent).toHaveCount(1);

        // expect: Its computed display is 'none' and it has the inline style 'display: none;'.
        expect(await nextParent.evaluate((el) => getComputedStyle(el).display)).toBe('none');
        await expect(nextParent).toHaveAttribute('style', 'display: none;');

        // expect: `page.locator('.jscroll-next-parent a').isVisible()` is false.
        await expect(nextLink).toBeHidden();

        // expect: `getByRole('link', { name: 'next page' })` matches 0 elements.
        await expect(page.getByRole('link', { name: 'next page' })).toHaveCount(0);

        // expect: The only accessible links are 'Skip to content', the home link, 'Elemental Selenium' and 'Sauce Labs'.
        const accessibleLinks = await page.locator('a').evaluateAll((els) =>
          els
            .map((el) => {
              const style = window.getComputedStyle(el);
              const rect = el.getBoundingClientRect();
              const name = (el.textContent ?? '').trim() || el.getAttribute('aria-label') || '';
              return {
                name,
                visible:
                  style.display !== 'none' &&
                  style.visibility !== 'hidden' &&
                  rect.width > 0 &&
                  rect.height > 0,
              };
            })
            .filter((link) => link.visible && link.name)
            .map((link) => link.name)
            .sort(),
        );
        expect(accessibleLinks).toEqual([
          'Elemental Selenium',
          'Sauce Labs',
          'Skip to content',
          'The Internet: home',
        ]);
        await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveCount(1);
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveCount(1);
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toHaveCount(1);
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toHaveCount(1);
      });

      await test.step('Scroll to the bottom and wait for 3 rows. Inspect the hidden link again.', async () => {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect(rows).toHaveCount(3);

        // expect: `.jscroll-next-parent` still has display 'none' and href '/infinite_scroll/4'.
        await expect(nextParent).toHaveCount(1);
        expect(await nextParent.evaluate((el) => getComputedStyle(el).display)).toBe('none');
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/4');

        // expect: `getByRole('link', { name: 'next page' })` still matches 0 elements.
        await expect(page.getByRole('link', { name: 'next page' })).toHaveCount(0);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Scroll-triggered loading', () => {
    test('@regression Initial page state and auto-loaded baseline', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      let nextLink: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/infinite_scroll (baseURL + /infinite_scroll) at 1280x720.', async () => {
        await page.goto('/infinite_scroll');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Infinite Scroll' is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Infinite Scroll' }),
        ).toBeVisible();

        // expect: Header 'Skip to content' (#content), home link ('/'), and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
        await expect(page.locator('#content')).toBeAttached();
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
      });

      await test.step("Wait for the initial jscroll auto-load to settle (`.jscroll-added` count 2 and hidden next link href '/infinite_scrol...", async () => {
        const rows = page.locator('.jscroll-added');
        nextLink = page.locator('.jscroll-next-parent a');
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: `.scroll` contains exactly one `.jscroll-inner` wrapper.
        await expect(page.locator('.scroll .jscroll-inner')).toHaveCount(1);

        // expect: Exactly two `.jscroll-added` rows exist inside `.jscroll-inner`.
        await expect(page.locator('.jscroll-inner .jscroll-added')).toHaveCount(2);

        // expect: Each row starts with a `<br>` and has text content longer than 1000 characters.
        const rowInfo = await rows.evaluateAll((els) =>
          els.map((el) => ({
            firstNode: el.firstElementChild?.tagName ?? el.firstChild?.nodeName,
            textLength: (el.textContent ?? '').trim().length,
          })),
        );
        expect(rowInfo).toHaveLength(2);
        for (const row of rowInfo) {
          expect(row.firstNode).toBe('BR');
          expect(row.textLength).toBeGreaterThan(1000);
        }

        // expect: Document scrollHeight is greater than the 720 px viewport height (observed about 1091–1107 px) and window.scrollY is 0.
        const layout = await page.evaluate(() => ({
          scrollHeight: document.documentElement.scrollHeight,
          scrollY: window.scrollY,
        }));
        expect(layout.scrollHeight).toBeGreaterThan(720);
        expect(layout.scrollHeight).toBeGreaterThanOrEqual(1050);
        expect(layout.scrollHeight).toBeLessThanOrEqual(1150);
        expect(layout.scrollY).toBe(0);
      });

      await test.step('Inspect the hidden next-page link.', async () => {
        const nextParent = page.locator('.jscroll-added').last().locator('.jscroll-next-parent');
        await expect(nextParent).toHaveCount(1);

        // expect: `.jscroll-next-parent` exists inside the last `.jscroll-added` row with inline style 'display: none;' and computed display 'none'.
        await expect(nextParent).toHaveAttribute('style', 'display: none;');
        expect(await nextParent.evaluate((el) => getComputedStyle(el).display)).toBe('none');

        // expect: Its child link has text 'next page' and href '/infinite_scroll/3'.
        await expect(nextLink).toHaveText('next page');
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: The link is not visible and `getByRole('link', { name: 'next page' })` matches 0 elements.
        await expect(nextLink).toBeHidden();
        await expect(page.getByRole('link', { name: 'next page' })).toHaveCount(0);
      });
    });
  });
});

// From mouse-wheel-load.spec.ts
test.describe('mouse-wheel-load', () => {
  test.describe('Scroll-triggered loading', () => {
    test('@regression Mouse wheel scrolling to the bottom triggers a load', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      let rows: import('@playwright/test').Locator;
      let nextLink: import('@playwright/test').Locator;
      let tracker: import('../../utils/requestTracker').RequestTracker;

      await test.step('Navigate to /infinite_scroll and wait for the settled baseline (2 rows).', async () => {
        await page.goto('/infinite_scroll');
        rows = page.locator('.jscroll-added');
        nextLink = page.locator('.jscroll-next-parent a');
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: window.scrollY is 0 and next href is '/infinite_scroll/3'.
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        tracker = trackRequests(page, '/infinite_scroll/');
      });

      await test.step('Move the mouse over the page content (e.g. 640, 400) and call `page.mouse.wheel(0, 3000)`.', async () => {
        await page.mouse.move(640, 400);
        await page.mouse.wheel(0, 3000);

        // expect: window.scrollY becomes greater than 0.
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

        // expect: `.jscroll-added` count becomes 3.
        await expect(rows).toHaveCount(3);

        // expect: The hidden next link href becomes '/infinite_scroll/4'.
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/4');

        // expect: A request for '/infinite_scroll/3' is observed.
        await expect.poll(() => tracker.count).toBe(1);
        expect(tracker.urls[0]).toMatch(/\/infinite_scroll\/3$/);
      });
    });
  });
});

// From partial-scroll-no-load.spec.ts
test.describe('partial-scroll-no-load', () => {
  test.describe('Scroll-triggered loading', () => {
    test('@regression Partial scrolling does not load more content', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      let rows: import('@playwright/test').Locator;
      let nextLink: import('@playwright/test').Locator;

      await test.step("Navigate to /infinite_scroll and wait for the settled baseline (2 rows, next href '/infinite_scroll/3').", async () => {
        await page.goto('/infinite_scroll');
        rows = page.locator('.jscroll-added');
        nextLink = page.locator('.jscroll-next-parent a');
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: `.jscroll-added` count is 2.
        await expect(rows).toHaveCount(2);
      });

      await test.step("Attach a request listener for '/infinite_scroll/' and scroll partway down, e.g. `window.scrollTo(0, 100)`, then wait...", async () => {
        const tracker = trackRequests(page, '/infinite_scroll/');
        await page.evaluate(() => window.scrollTo(0, 100));
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: scroll coalescing / no load on partial scroll
        await page.waitForTimeout(1000);

        // expect: window.scrollY is 100.
        expect(await page.evaluate(() => window.scrollY)).toBe(100);

        // expect: `.jscroll-added` count remains 2.
        await expect(rows).toHaveCount(2);

        // expect: The hidden next link href remains '/infinite_scroll/3'.
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: No new '/infinite_scroll/' request is made.
        expect(tracker.urls).toHaveLength(0);
      });

      await test.step('Now scroll to the bottom (`window.scrollTo(0, document.documentElement.scrollHeight)`).', async () => {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

        // expect: `.jscroll-added` count becomes 3 and next href becomes '/infinite_scroll/4'.
        await expect(rows).toHaveCount(3);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/4');
      });
    });
  });
});

// From rapid-scroll-coalesce.spec.ts
test.describe('rapid-scroll-coalesce', () => {
  test.describe('Scroll-triggered loading', () => {
    test('@regression Rapid repeated bottom scrolls coalesce into one load', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      let rows: import('@playwright/test').Locator;
      let nextLink: import('@playwright/test').Locator;
      let tracker: import('../../utils/requestTracker').RequestTracker;

      await test.step("Navigate to /infinite_scroll and wait for the settled baseline (2 rows, next href '/infinite_scroll/3').", async () => {
        await page.goto('/infinite_scroll');
        rows = page.locator('.jscroll-added');
        nextLink = page.locator('.jscroll-next-parent a');
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: `.jscroll-added` count is 2.
        await expect(rows).toHaveCount(2);

        tracker = trackRequests(page, '/infinite_scroll/');
      });

      await test.step('Scroll to the bottom, wait ~100 ms, then scroll to the bottom again while the first load is in flight, and wait for t...', async () => {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: scroll coalescing / no load on partial scroll
        await page.waitForTimeout(100);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect(rows).toHaveCount(3);
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: scroll coalescing / no load on partial scroll
        await page.waitForTimeout(700);

        // expect: Exactly one new row is appended: `.jscroll-added` count becomes 3 (not 4).
        await expect(rows).toHaveCount(3);

        // expect: Exactly one request for '/infinite_scroll/3' is observed.
        expect(tracker.urls).toHaveLength(1);
        expect(tracker.urls[0]).toMatch(/\/infinite_scroll\/3$/);

        // expect: The hidden next link href becomes '/infinite_scroll/4'.
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/4');
      });

      await test.step('Scroll to the bottom once more now that the previous load has settled.', async () => {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

        // expect: `.jscroll-added` count becomes 4 and next href becomes '/infinite_scroll/5' (loading resumes normally).
        await expect(rows).toHaveCount(4);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/5');
      });
    });
  });
});

// From reload-resets.spec.ts
test.describe('reload-resets', () => {
  test.describe('Scroll-triggered loading', () => {
    test('@regression Reload resets loaded rows and scroll position', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      let rows: import('@playwright/test').Locator;
      let nextLink: import('@playwright/test').Locator;

      await test.step('Navigate to /infinite_scroll and wait for the settled baseline (2 rows).', async () => {
        await page.goto('/infinite_scroll');
        rows = page.locator('.jscroll-added');
        nextLink = page.locator('.jscroll-next-parent a');
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: window.scrollY is 0 and `.jscroll-added` count is 2.
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
        await expect(rows).toHaveCount(2);
      });

      await test.step('Scroll to the bottom and wait for the row count to become 3.', async () => {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

        // expect: 3 rows exist and window.scrollY is greater than 0.
        await expect(rows).toHaveCount(3);
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
      });

      await test.step('Reload the page (`page.reload()`) and wait for the baseline to settle again.', async () => {
        await page.reload();

        // expect: `.jscroll-added` count returns to 2.
        await expect(rows).toHaveCount(2);

        // expect: The hidden next link href is '/infinite_scroll/3'.
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: window.scrollY is 0.
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

        // expect: Document scrollHeight returns to the baseline range (~1091–1107 px).
        const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
        expect(scrollHeight).toBeGreaterThanOrEqual(1060);
        expect(scrollHeight).toBeLessThanOrEqual(1150);
      });
    });
  });
});

// From repeated-scrolls.spec.ts
test.describe('repeated-scrolls', () => {
  test.describe('Scroll-triggered loading', () => {
    test('@regression Repeated bottom scrolls append one sequential row each time', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      let rows: import('@playwright/test').Locator;
      let nextLink: import('@playwright/test').Locator;
      let tracker: import('../../utils/requestTracker').RequestTracker;

      await test.step("Navigate to /infinite_scroll and wait for the settled baseline (2 rows, next href '/infinite_scroll/3').", async () => {
        await page.goto('/infinite_scroll');
        rows = page.locator('.jscroll-added');
        nextLink = page.locator('.jscroll-next-parent a');
        await expect(rows).toHaveCount(2);
        await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

        // expect: Baseline rows = 2.
        await expect(rows).toHaveCount(2);

        tracker = trackRequests(page, '/infinite_scroll/');
      });

      await test.step('For three consecutive rounds: record the current scrollHeight, scroll to the bottom, wait for the row count to increa...', async () => {
        for (let round = 1; round <= 3; round++) {
          const before = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

          await expect.poll(() => tracker.count).toBe(round);
          await expect(rows).toHaveCount(2 + round);
          await expect(nextLink).toHaveAttribute('href', `/infinite_scroll/${round + 3}`);

          const after = await page.evaluate(() => document.documentElement.scrollHeight);
          const delta = after - before;

          // expect: After round 1: 3 rows, next href '/infinite_scroll/4', scrollHeight increased by about 400 px.
          // expect: After round 2: 4 rows, next href '/infinite_scroll/5', scrollHeight increased by about 400–416 px.
          // expect: After round 3: 5 rows, next href '/infinite_scroll/6', scrollHeight increased by about 400–416 px.
          await expect(rows).toHaveCount(2 + round);
          expect(delta).toBeGreaterThanOrEqual(370);
          expect(delta).toBeLessThanOrEqual(430);

          // expect: Each round triggers exactly one request, for '/infinite_scroll/3', '/infinite_scroll/4' and '/infinite_scroll/5' respectively.
          expect(tracker.urls).toHaveLength(round);
          expect(tracker.urls[round - 1]).toMatch(new RegExp(`/infinite_scroll/${round + 2}$`));
        }

        // expect: The heading 'Infinite Scroll' and footer remain in the DOM, and the page URL remains /infinite_scroll.
        await expect(page.locator('h3')).toHaveText('Infinite Scroll');
        await expect(page.locator('h3')).toBeAttached();
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
        expect(page.url()).toBe(fullUrl('/infinite_scroll'));
      });
    });
  });
});
