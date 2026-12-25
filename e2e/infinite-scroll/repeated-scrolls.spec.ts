// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { trackRequests } from '../../utils/requestTracker';
import { fullUrl } from '../../data/urls';

test.describe('Scroll-triggered loading', () => {
  test('Repeated bottom scrolls append one sequential row each time', async ({ page }) => {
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
