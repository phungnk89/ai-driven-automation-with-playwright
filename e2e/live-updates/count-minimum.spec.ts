// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Default and valid-parameter runs', () => {
  test('Minimum count boundary delivers exactly one update', async ({ page }) => {
    let sseRequestPromise: Promise<import('@playwright/test').Request>;
    let start: import('@playwright/test').Locator;
    let connection: import('@playwright/test').Locator;
    let updates: import('@playwright/test').Locator;

    await test.step("Navigate to /live_updates?count=1&interval=200 and click 'Start updates'.", async () => {
      await page.goto('/live_updates?count=1&interval=200');
      sseRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );
      start = page.locator('#start');
      connection = page.locator('#connection');
      updates = page.locator('#updates li.update');

      await page.evaluate(() => {
        const store = window as unknown as {
          __startSnapshot: {
            disabled: boolean;
            connection: string | null;
            updateCount: number;
          } | null;
        };
        store.__startSnapshot = null;
        document.addEventListener(
          'click',
          (event) => {
            const target = event.target as HTMLElement | null;
            if (!target?.closest('#start')) {
              return;
            }
            const button = document.getElementById('start') as HTMLButtonElement;
            store.__startSnapshot = {
              disabled: button.disabled,
              connection: document.getElementById('connection')?.textContent ?? null,
              updateCount: document.querySelectorAll('#updates li').length,
            };
          },
          { once: true },
        );
      });

      await start.click();
      const immediateState = await page.evaluate(
        () =>
          (
            window as unknown as {
              __startSnapshot: {
                disabled: boolean;
                connection: string | null;
                updateCount: number;
              } | null;
            }
          ).__startSnapshot,
      );

      // expect: `#start` is disabled immediately after the click.
      expect(immediateState?.disabled).toBe(true);
    });

    await test.step("Wait for `#connection` to show 'Done: the server sent all updates' (timeout at least 10 seconds).", async () => {
      const sseRequest = await sseRequestPromise;
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 15000 });

      // expect: SSE request URL contains `count=1&interval=200`.
      expect(sseRequest.url()).toContain('count=1&interval=200');

      // expect: `#updates li.update` has count 1.
      await expect(updates).toHaveCount(1);

      // expect: The single item has text 'Update 1 of 1' and `data-id` '1'.
      await expect(updates).toHaveText('Update 1 of 1');
      await expect(updates).toHaveAttribute('data-id', '1');

      // expect: `#start` is enabled again.
      await expect(start).toBeEnabled();
    });
  });
});
