// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Hidden link and direct fragment URLs', () => {
  test('Hidden next-page link is not actionable through roles', async ({ page }) => {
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
