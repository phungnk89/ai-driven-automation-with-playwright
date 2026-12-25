// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { trackRequests } from '../../utils/requestTracker';

test.describe('Scroll-triggered loading', () => {
  test('Rapid repeated bottom scrolls coalesce into one load', async ({ page }) => {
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
