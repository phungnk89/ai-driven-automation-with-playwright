// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Figure hover interactions', () => {
  test('Captions are not revealed by keyboard focus and hidden links are not in the accessibility tree', async ({
    page,
  }) => {
    // 1. Navigate to /hovers.
    await page.goto('/hovers');
    const captions = page.locator('.figcaption');

    // expect: All captions are hidden and no 'View profile' link is present in the accessibility tree (`getByRole('link', { name: 'View profile' })` count is 0).
    for (let i = 0; i < 3; i++) {
      await expect(captions.nth(i)).toBeHidden();
    }
    await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);

    // 2. Press Tab repeatedly through the page's focusable elements (at least 6 times).
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press('Tab');
      // expect: No caption becomes visible at any point.
      for (let j = 0; j < 3; j++) {
        await expect(captions.nth(j)).toBeHidden();
      }
      // expect: The focused element is never a 'View profile' link.
      const focusedHref = await page.evaluate(
        () => document.activeElement?.getAttribute('href') ?? null,
      );
      expect(focusedHref === null || !focusedHref.startsWith('/users/')).toBe(true);
    }

    // 3. Programmatically focus the first figure's hidden 'View profile' link (`locator.focus()`).
    await page.locator('.figure').nth(0).locator('.figcaption a').focus();

    // expect: The first caption remains hidden (CSS `:hover` does not respond to focus).
    await expect(captions.nth(0)).toBeHidden();
    // expect: No caption is visible and `getByRole('link', { name: 'View profile' })` still matches 0 elements.
    for (let i = 0; i < 3; i++) {
      await expect(captions.nth(i)).toBeHidden();
    }
    await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);

    // 4. Hover the first figure, then move the pointer away.
    await page.locator('.figure').nth(0).hover();

    // expect: After hover the 'View profile' link is exposed (count 1 while visible); after pointer leave it is hidden and count returns to 0.
    await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(1);
    await page.mouse.move(900, 500);
    await expect(captions.nth(0)).toBeHidden();
    await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);
  });
});
