// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Default and valid-parameter runs', () => {
  test('Maximum count boundary streams ten updates in order', async ({ page }) => {
    let sseRequestPromise: Promise<import('@playwright/test').Request>;
    let start: import('@playwright/test').Locator;
    let connection: import('@playwright/test').Locator;
    let updates: import('@playwright/test').Locator;

    await test.step("Navigate to /live_updates?count=10&interval=200 and click 'Start updates'.", async () => {
      await page.goto('/live_updates?count=10&interval=200');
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
          __firstUpdate: { disabled: boolean; text: string | null; dataId: string | null } | null;
        };
        store.__startSnapshot = null;
        store.__firstUpdate = null;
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
        const list = document.getElementById('updates')!;
        new MutationObserver(() => {
          const first = list.querySelector('li.update');
          if (first && store.__firstUpdate === null) {
            store.__firstUpdate = {
              disabled: (document.getElementById('start') as HTMLButtonElement).disabled,
              text: first.textContent,
              dataId: first.getAttribute('data-id'),
            };
          }
        }).observe(list, { childList: true });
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

      // expect: `#start` is disabled and `#connection` shows 'Connecting...'.
      expect(immediateState?.disabled).toBe(true);
      expect(immediateState?.connection).toBe('Connecting...');
    });

    await test.step('Wait for the first update to appear.', async () => {
      await expect(updates.first()).toHaveText('Update 1 of 10', { timeout: 15000 });

      // expect: `#updates li.update` has count at least 1.
      const countAtFirstUpdate = await updates.count();
      expect(countAtFirstUpdate).toBeGreaterThanOrEqual(1);
      expect(countAtFirstUpdate).toBeLessThanOrEqual(10);

      // expect: The first item has text 'Update 1 of 10' and `data-id` '1'.
      await expect(updates.first()).toHaveText('Update 1 of 10');
      await expect(updates.first()).toHaveAttribute('data-id', '1');

      // expect: `#start` is still disabled until all updates finish.
      const firstUpdateState = await page.evaluate(
        () =>
          (
            window as unknown as {
              __firstUpdate: {
                disabled: boolean;
                text: string | null;
                dataId: string | null;
              } | null;
            }
          ).__firstUpdate,
      );
      expect(firstUpdateState).toEqual({
        disabled: true,
        text: 'Update 1 of 10',
        dataId: '1',
      });
    });

    await test.step("Wait for `#connection` to show 'Done: the server sent all updates' (timeout at least 20 seconds).", async () => {
      const sseRequest = await sseRequestPromise;
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 25000 });

      // expect: `#updates li.update` has count 10.
      await expect(updates).toHaveCount(10);

      // expect: Texts are 'Update 1 of 10' through 'Update 10 of 10' in order.
      await expect(updates).toHaveText(
        Array.from({ length: 10 }, (_, index) => `Update ${index + 1} of 10`),
      );

      // expect: `data-id` values are '1' through '10' in order.
      expect(
        await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
      ).toEqual(Array.from({ length: 10 }, (_, index) => String(index + 1)));

      // expect: SSE request URL contains `count=10&interval=200`, and `#start` is enabled again.
      expect(sseRequest.url()).toContain('count=10&interval=200');
      await expect(start).toBeEnabled();
    });
  });
});
