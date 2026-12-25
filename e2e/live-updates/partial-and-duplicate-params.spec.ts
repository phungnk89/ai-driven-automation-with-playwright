// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Query edge cases and error handling', () => {
  test('Partially valid and repeated query parameters use first valid value', async ({ page }) => {
    const start = page.locator('#start');
    const connection = page.locator('#connection');
    const updates = page.locator('#updates li.update');

    await test.step("Navigate to https://the-internet.herokuapp.com/live_updates?count=2&interval=abc, capture the SSE request, click 'Sta...", async () => {
      await page.goto('/live_updates?count=2&interval=abc');
      const firstRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );
      await start.click();
      const firstRequest = await firstRequestPromise;

      // expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=2` (only count is forwarded).
      expect(firstRequest.url()).toBe(fullUrl('/live_updates/events?count=2'));

      // expect: Wait for 'Done: the server sent all updates' (timeout at least 15 seconds): list has 2 items 'Update 1 of 2', 'Update 2 of 2' with `data-id` '1', '2'.
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 20000 });
      await expect(updates).toHaveCount(2);
      await expect(updates).toHaveText(['Update 1 of 2', 'Update 2 of 2']);
      expect(
        await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
      ).toEqual(['1', '2']);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/live_updates?count=1&count=4&interval=200, capture the SSE request, cl...', async () => {
      await page.goto('/live_updates?count=1&count=4&interval=200');
      const secondRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );
      await start.click();
      const secondRequest = await secondRequestPromise;

      // expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=1&interval=200` (only the first `count` value is used).
      expect(secondRequest.url()).toBe(fullUrl('/live_updates/events?count=1&interval=200'));

      // expect: Wait for completion: list has exactly 1 item 'Update 1 of 1' with `data-id` '1'.
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 15000 });
      await expect(updates).toHaveCount(1);
      await expect(updates).toHaveText('Update 1 of 1');
      await expect(updates).toHaveAttribute('data-id', '1');
    });
  });
});
