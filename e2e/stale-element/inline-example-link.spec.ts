// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Timer mode (?interval query parameter)', () => {
  test('The inline example link navigates to the timed page', async ({ page }) => {
    await test.step('Navigate to /stale_element.', async () => {
      await page.goto('/stale_element');

      // expect: #timer-status is "Timer: off".
      await expect(page.locator('#timer-status')).toHaveText('Timer: off');
    });

    await test.step('Click the inline link with text "/stale_element?interval=2000" inside the explanatory paragraph.', async () => {
      const link = page.getByRole('link', { name: '/stale_element?interval=2000' });
      await Promise.all([page.waitForURL('**/stale_element?interval=2000'), link.click()]);

      // expect: URL becomes https://the-internet.herokuapp.com/stale_element?interval=2000.
      await expect(page).toHaveURL('/stale_element?interval=2000');

      // expect: Heading level 3 "Stale Element" is visible.
      await expect(page.getByRole('heading', { name: 'Stale Element', level: 3 })).toBeVisible();

      // expect: #timer-status text is "Timer: every 2000 ms".
      await expect(page.locator('#timer-status')).toHaveText('Timer: every 2000 ms');

      // expect: #render-count starts at "Rebuilt 0 times".
      await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
    });

    await test.step('Wait/poll without clicking (timeout ~5 s).', async () => {
      // expect: #render-count changes to a text matching /^Rebuilt [1-9]\d* times?$/.
      await expect(page.locator('#render-count')).toHaveText(/^Rebuilt [1-9]\d* times?$/, {
        timeout: 6000,
      });

      // expect: #items li count is 3 with texts "Item 1", "Item 2", "Item 3".
      const items = page.locator('#items li');
      await expect(items).toHaveCount(3);
      await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
    });
  });
});
