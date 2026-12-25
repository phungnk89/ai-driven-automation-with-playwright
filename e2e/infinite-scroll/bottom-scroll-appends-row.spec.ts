// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { trackRequests } from '../../utils/requestTracker';
import { fullUrl } from '../../data/urls';

test.describe('Scroll-triggered loading', () => {
  test('Scrolling to the bottom appends one row and loads the next page', async ({ page }) => {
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
