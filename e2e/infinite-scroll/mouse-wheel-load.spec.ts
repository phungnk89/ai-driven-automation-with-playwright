// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { trackRequests } from '../../utils/requestTracker';

test.describe('Scroll-triggered loading', () => {
  test('Mouse wheel scrolling to the bottom triggers a load', async ({ page }) => {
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
