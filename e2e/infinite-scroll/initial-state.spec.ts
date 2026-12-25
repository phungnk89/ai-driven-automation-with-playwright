// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Scroll-triggered loading', () => {
  test('Initial page state and auto-loaded baseline', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    let nextLink: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/infinite_scroll (baseURL + /infinite_scroll) at 1280x720.', async () => {
      await page.goto('/infinite_scroll');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Infinite Scroll' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Infinite Scroll' })).toBeVisible();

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
