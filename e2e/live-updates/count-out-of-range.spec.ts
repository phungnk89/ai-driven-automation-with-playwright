// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Query edge cases and error handling', () => {
  test('Out-of-range count values are clamped to 1 and 10', async ({ page }) => {
    const start = page.locator('#start');
    const connection = page.locator('#connection');
    const updates = page.locator('#updates li.update');

    await test.step("Navigate to /live_updates?count=0&interval=200, capture the SSE request and click 'Start updates'.", async () => {
      await page.goto('/live_updates?count=0&interval=200');
      const zeroRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );
      await start.click();
      const zeroRequest = await zeroRequestPromise;

      // expect: SSE request URL includes `count=0&interval=200` (the page forwards digits as-is).
      expect(zeroRequest.url()).toContain('count=0&interval=200');

      // expect: Wait for 'Done: the server sent all updates' (timeout at least 15 seconds): list has exactly 1 item, text 'Update 1 of 1', `data-id` '1'.
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 20000 });
      await expect(updates).toHaveCount(1);
      await expect(updates).toHaveText('Update 1 of 1');
      await expect(updates).toHaveAttribute('data-id', '1');
    });

    await test.step("Navigate to /live_updates?count=11&interval=200, capture the SSE request and click 'Start updates'.", async () => {
      await page.goto('/live_updates?count=11&interval=200');
      const elevenRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );
      await start.click();
      const elevenRequest = await elevenRequestPromise;

      // expect: SSE request URL includes `count=11&interval=200`.
      expect(elevenRequest.url()).toContain('count=11&interval=200');

      // expect: Wait for 'Done: the server sent all updates' (timeout at least 20 seconds): list has exactly 10 items with texts 'Update 1 of 10'..'Update 10 of 10' and `data-id` '1'..'10'.
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 25000 });
      await expect(updates).toHaveCount(10);
      await expect(updates).toHaveText(
        Array.from({ length: 10 }, (_, index) => `Update ${index + 1} of 10`),
      );
      expect(
        await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
      ).toEqual(Array.from({ length: 10 }, (_, index) => String(index + 1)));

      // expect: `#start` is enabled after completion.
      await expect(start).toBeEnabled();
    });
  });
});
