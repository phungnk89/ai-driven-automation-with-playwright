// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { trackRequests } from '../../utils/requestTracker';

test.describe('Scroll-triggered loading', () => {
  test('Partial scrolling does not load more content', async ({ page }) => {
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
