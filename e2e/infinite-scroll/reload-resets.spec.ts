// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Scroll-triggered loading', () => {
  test('Reload resets loaded rows and scroll position', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    // 1. Navigate to /infinite_scroll and wait for the settled baseline (2 rows).
    await page.goto('/infinite_scroll');
    const rows = page.locator('.jscroll-added');
    const nextLink = page.locator('.jscroll-next-parent a');
    await expect(rows).toHaveCount(2);
    await expect(nextLink).toHaveAttribute('href', '/infinite_scroll/3');

    // expect: window.scrollY is 0 and `.jscroll-added` count is 2.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(rows).toHaveCount(2);

    // 2. Scroll to the bottom and wait for the row count to become 3.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

    // expect: 3 rows exist and window.scrollY is greater than 0.
    await expect(rows).toHaveCount(3);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    // 3. Reload the page (`page.reload()`) and wait for the baseline to settle again.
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
