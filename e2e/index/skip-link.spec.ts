// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and shared navigation', () => {
  test('Skip link appears on focus and jumps to content', async ({ page }) => {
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
