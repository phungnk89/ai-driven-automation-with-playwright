// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state', () => {
  test('Fresh page shows disconnected state and no updates', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/live_updates.', async () => {
      await page.goto('/live_updates');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Live Updates' is visible.
      await expect(page.getByRole('heading', { name: 'Live Updates', level: 3 })).toBeVisible();

      // expect: Explanatory paragraph mentions Server-Sent Events, `?count=` (1 to 10) and `?interval=` (200 to 2000).
      const paragraph = page.locator('p').filter({ hasText: 'Server-Sent Events' });
      await expect(paragraph).toBeVisible();
      await expect(paragraph).toContainText('Server-Sent Events');
      await expect(paragraph).toContainText('?count=');
      await expect(paragraph).toContainText('1 to 10');
      await expect(paragraph).toContainText('?interval=');
      await expect(paragraph).toContainText('200 to 2000');
    });

    await test.step('Inspect the controls and status.', async () => {
      // expect: Button 'Start updates' (`#start`) is visible and enabled.
      const start = page.locator('#start');
      await expect(start).toBeVisible();
      await expect(start).toBeEnabled();
      await expect(start).toHaveText('Start updates');
      await expect(start).toHaveAttribute('type', 'button');

      // expect: Only one button exists on the page (no pause or resume button).
      await expect(page.locator('button')).toHaveCount(1);

      // expect: `#connection` is visible, has `role="status"`, and text 'Not connected'.
      const connection = page.locator('#connection');
      await expect(connection).toBeVisible();
      await expect(connection).toHaveAttribute('role', 'status');
      await expect(connection).toHaveText('Not connected');

      // expect: `#updates` is an empty list with 0 `li` items.
      const updates = page.locator('#updates');
      await expect(updates).toBeAttached();
      expect(await updates.evaluate((element) => element.tagName)).toBe('UL');
      expect(await updates.evaluate((element) => element.children.length)).toBe(0);
      await expect(page.locator('#updates li')).toHaveCount(0);
    });
  });
});
