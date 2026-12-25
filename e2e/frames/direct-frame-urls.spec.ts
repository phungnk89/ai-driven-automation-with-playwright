// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Nested frames', () => {
  test('Frame endpoints render standalone when opened directly', async ({ page }) => {
    const bodyText = async () => (await page.locator('body').innerText()).trim();

    await test.step('Navigate directly to https://the-internet.herokuapp.com/frame_middle.', async () => {
      await page.goto('/frame_middle');

      // expect: URL ends with /frame_middle, page title is '' and page.frames() has length 1.
      await expect(page).toHaveURL(/\/frame_middle$/);
      await expect(page).toHaveTitle('');
      expect(page.frames()).toHaveLength(1);

      // expect: Body text (trimmed) is 'MIDDLE' and #content text is 'MIDDLE'.
      expect(await bodyText()).toBe('MIDDLE');
      await expect(page.locator('#content')).toHaveText('MIDDLE');

      // expect: No headings and no links are present.
      await expect(page.locator('h1, h2, h3, h4, h5, h6')).toHaveCount(0);
      await expect(page.locator('a')).toHaveCount(0);
    });

    await test.step('Navigate directly to https://the-internet.herokuapp.com/frame_bottom.', async () => {
      await page.goto('/frame_bottom');

      // expect: Body text (trimmed) is 'BOTTOM' and page.frames() has length 1.
      expect(await bodyText()).toBe('BOTTOM');
      expect(page.frames()).toHaveLength(1);
    });

    await test.step('Navigate directly to https://the-internet.herokuapp.com/frame_left, then to https://the-internet.herokuapp.com/frame_...', async () => {
      await page.goto('/frame_left');

      // expect: /frame_left body text (trimmed) is 'LEFT'.
      expect(await bodyText()).toBe('LEFT');

      await page.goto('/frame_right');

      // expect: /frame_right body text (trimmed) is 'RIGHT'.
      expect(await bodyText()).toBe('RIGHT');
    });
  });
});
