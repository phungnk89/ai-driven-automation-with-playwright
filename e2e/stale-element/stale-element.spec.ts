// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From detached-handles-after-rebuild.spec.ts
test.describe('detached-handles-after-rebuild', () => {
  test.describe('Manual list rebuilds', () => {
    test('@regression Element handles from before a rebuild are detached after the list is rebuilt', async ({
      page,
    }) => {
      let ulHandle: import('@playwright/test').ElementHandle<SVGElement | HTMLElement>;
      let liHandle: import('@playwright/test').ElementHandle<SVGElement | HTMLElement>;

      await test.step('Navigate to /stale_element.', async () => {
        await page.goto('/stale_element');

        // expect: #render-count is "Rebuilt 0 times".
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
      });

      await test.step('Capture an ElementHandle for #items (ulHandle) and an ElementHandle for the first li.item (liHandle).', async () => {
        ulHandle = await page.locator('#items').elementHandle();
        liHandle = await page.locator('#items li.item').first().elementHandle();
        expect(ulHandle).not.toBeNull();
        expect(liHandle).not.toBeNull();

        // expect: ulHandle.isVisible() is true.
        await expect.poll(() => ulHandle!.isVisible()).toBe(true);

        // expect: liHandle.isVisible() is true and liHandle.textContent() is "Item 1".
        await expect.poll(() => liHandle!.isVisible()).toBe(true);
        await expect.poll(() => liHandle!.textContent()).toBe('Item 1');
      });

      await test.step('Click the "Rebuild the list" button.', async () => {
        await page.locator('#rerender').click();

        // expect: #render-count becomes "Rebuilt 1 time".
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 1 time');

        // expect: ulHandle.isVisible() returns false (the old list node is detached).
        await expect.poll(() => ulHandle!.isVisible()).toBe(false);

        // expect: liHandle.isVisible() returns false (the old item node is detached).
        await expect.poll(() => liHandle!.isVisible()).toBe(false);

        // expect: liHandle.textContent() still returns "Item 1" from the detached node.
        await expect.poll(() => liHandle!.textContent()).toBe('Item 1');

        // expect: Awaiting liHandle.click({ timeout: 1000 }) rejects with an error message
        // containing "Element is not attached to the DOM".
        let clickError: Error | undefined;
        try {
          await liHandle!.click({ timeout: 1000 });
        } catch (err) {
          clickError = err as Error;
        }
        expect(clickError).toBeDefined();
        expect(clickError!.message).toContain('Element is not attached to the DOM');
      });

      await test.step('Use fresh locators to inspect the rebuilt list.', async () => {
        const freshItems = page.locator('#items li');

        // expect: page.locator('#items li') has count 3 with texts "Item 1", "Item 2", "Item 3".
        await expect(freshItems).toHaveCount(3);
        await expect(freshItems).toHaveText(['Item 1', 'Item 2', 'Item 3']);

        // expect: The first fresh item's data-index is "1" and its class is "item".
        await expect(freshItems.first()).toHaveAttribute('data-index', '1');
        await expect(freshItems.first()).toHaveAttribute('class', 'item');

        // expect: #rerender is still clickable and clicking it again shows "Rebuilt 2 times".
        const button = page.locator('#rerender');
        await expect(button).toBeEnabled();
        await button.click();
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 2 times');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Manual list rebuilds', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/stale_element (baseURL + /stale_element).', async () => {
        await page.goto('/stale_element');

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Stale Element" is visible.
        await expect(page.getByRole('heading', { name: 'Stale Element', level: 3 })).toBeVisible();

        // expect: The explanatory paragraph mentions "thrown away and drawn again" and "a reference to an old one is stale".
        const example = page.locator('#content .example p').first();
        await expect(example).toContainText('thrown away and drawn again');
        await expect(example).toContainText('a reference to an old one is stale');

        // expect: The paragraph contains a link with text "/stale_element?interval=2000" and href="/stale_element?interval=2000".
        const exampleLink = example.getByRole('link');
        await expect(exampleLink).toHaveText('/stale_element?interval=2000');
        await expect(exampleLink).toHaveAttribute('href', '/stale_element?interval=2000');

        // expect: URL has no query string.
        await expect(page).toHaveURL('/stale_element');
      });

      await test.step('Inspect the button and list.', async () => {
        const button = page.locator('#rerender');

        // expect: Button #rerender is visible, enabled, has type="button" and text "Rebuild the list".
        await expect(button).toBeVisible();
        await expect(button).toBeEnabled();
        await expect(button).toHaveAttribute('type', 'button');
        await expect(button).toHaveText('Rebuild the list');

        // expect: Exactly one ul#items exists and it has no class attribute.
        const list = page.locator('ul#items');
        await expect(list).toHaveCount(1);
        expect(await list.getAttribute('class')).toBeNull();

        // expect: #items li count is 3.
        const items = page.locator('#items li');
        await expect(items).toHaveCount(3);

        // expect: The three items have class "item", data-index values "1", "2", "3",
        // and texts "Item 1", "Item 2", "Item 3" in order.
        expect(
          await items.evaluateAll((els) =>
            els.map((el) => ({
              className: el.getAttribute('class'),
              dataIndex: el.getAttribute('data-index'),
              text: el.textContent?.trim(),
            })),
          ),
        ).toEqual([
          { className: 'item', dataIndex: '1', text: 'Item 1' },
          { className: 'item', dataIndex: '2', text: 'Item 2' },
          { className: 'item', dataIndex: '3', text: 'Item 3' },
        ]);
      });

      await test.step('Inspect the status texts.', async () => {
        // expect: #render-count text is "Rebuilt 0 times".
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

        // expect: #timer-status text is "Timer: off".
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');
      });
    });
  });
});

// From inline-example-link.spec.ts
test.describe('inline-example-link', () => {
  test.describe('Timer mode (?interval query parameter)', () => {
    test('@regression The inline example link navigates to the timed page', async ({ page }) => {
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
});

// From manual-rebuild-with-timer.spec.ts
test.describe('manual-rebuild-with-timer', () => {
  test.describe('Timer mode (?interval query parameter)', () => {
    test('@regression Manual rebuilds combine with an active timer', async ({ page }) => {
      await test.step('Navigate to /stale_element?interval=6000 (timer enabled but no automatic tick expected during the test).', async () => {
        await page.goto('/stale_element?interval=6000');

        // expect: #timer-status text is "Timer: every 6000 ms".
        await expect(page.locator('#timer-status')).toHaveText('Timer: every 6000 ms');

        // expect: #render-count text is "Rebuilt 0 times".
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
      });

      await test.step('Click "Rebuild the list" once.', async () => {
        await page.locator('#rerender').click();

        // expect: #render-count becomes "Rebuilt 1 time".
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 1 time');

        // expect: #timer-status is still "Timer: every 6000 ms".
        await expect(page.locator('#timer-status')).toHaveText('Timer: every 6000 ms');
      });

      await test.step('Click "Rebuild the list" again.', async () => {
        await page.locator('#rerender').click();

        // expect: #render-count becomes "Rebuilt 2 times".
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 2 times');

        // expect: #timer-status is still "Timer: every 6000 ms".
        await expect(page.locator('#timer-status')).toHaveText('Timer: every 6000 ms');

        // expect: #items li count is 3 with texts "Item 1", "Item 2", "Item 3" and data-index "1", "2", "3".
        const items = page.locator('#items li');
        await expect(items).toHaveCount(3);
        await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
        expect(
          await items.evaluateAll((els) => els.map((el) => el.getAttribute('data-index'))),
        ).toEqual(['1', '2', '3']);
      });
    });
  });
});

// From rebuild-once.spec.ts
test.describe('rebuild-once', () => {
  test.describe('Manual list rebuilds', () => {
    test('@regression Rebuilding the list once updates the counter with singular wording', async ({
      page,
    }) => {
      await test.step('Navigate to /stale_element.', async () => {
        await page.goto('/stale_element');

        // expect: #render-count is "Rebuilt 0 times" and #timer-status is "Timer: off".
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');
      });

      await test.step('Click the "Rebuild the list" button (#rerender).', async () => {
        await page.locator('#rerender').click();

        // expect: #render-count becomes "Rebuilt 1 time" (singular "time", not "times").
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 1 time');

        // expect: #items li still has 3 items with texts "Item 1", "Item 2", "Item 3" and data-index "1", "2", "3".
        const items = page.locator('#items li');
        await expect(items).toHaveCount(3);
        expect(
          await items.evaluateAll((els) =>
            els.map((el) => ({
              text: el.textContent?.trim(),
              dataIndex: el.getAttribute('data-index'),
            })),
          ),
        ).toEqual([
          { text: 'Item 1', dataIndex: '1' },
          { text: 'Item 2', dataIndex: '2' },
          { text: 'Item 3', dataIndex: '3' },
        ]);

        // expect: The page still has exactly one ul#items (no duplicate lists).
        await expect(page.locator('ul#items')).toHaveCount(1);

        // expect: #timer-status is still "Timer: off".
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');

        // expect: #rerender remains visible and enabled.
        await expect(page.locator('#rerender')).toBeVisible();
        await expect(page.locator('#rerender')).toBeEnabled();
      });
    });
  });
});

// From reload-and-navigation-reset.spec.ts
test.describe('reload-and-navigation-reset', () => {
  test.describe('State reset', () => {
    test('@regression Reload and navigation reset the rebuild counter and timer', async ({
      page,
    }) => {
      let button: import('@playwright/test').Locator;
      let count: import('@playwright/test').Locator;

      await test.step('Navigate to /stale_element and click "Rebuild the list" twice.', async () => {
        await page.goto('/stale_element');
        button = page.locator('#rerender');
        count = page.locator('#render-count');

        await button.click();
        await button.click();

        // expect: #render-count is "Rebuilt 2 times".
        await expect(count).toHaveText('Rebuilt 2 times');

        // expect: #timer-status is "Timer: off".
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: #render-count is "Rebuilt 0 times".
        await expect(count).toHaveText('Rebuilt 0 times');

        // expect: #timer-status is "Timer: off".
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');

        // expect: #items li count is 3 with texts "Item 1", "Item 2", "Item 3".
        const items = page.locator('#items li');
        await expect(items).toHaveCount(3);
        await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);

        // expect: #rerender is enabled.
        await expect(button).toBeEnabled();
      });

      await test.step('Navigate to /stale_element?interval=2000.', async () => {
        await page.goto('/stale_element?interval=2000');

        // expect: #timer-status text is "Timer: every 2000 ms".
        await expect(page.locator('#timer-status')).toHaveText('Timer: every 2000 ms');

        // expect: #render-count is "Rebuilt 0 times" on load.
        await expect(count).toHaveText('Rebuilt 0 times');
      });

      await test.step('Navigate back to /stale_element (without the query parameter).', async () => {
        await page.goto('/stale_element');

        // expect: #timer-status is "Timer: off".
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');

        // expect: #render-count is "Rebuilt 0 times".
        await expect(count).toHaveText('Rebuilt 0 times');

        // expect: Wait ~1.5 seconds and confirm #render-count is still "Rebuilt 0 times" (no leftover timer).
        // eslint-disable-next-line playwright/no-wait-for-timeout -- negative timing window: no timer should fire
        await page.waitForTimeout(1500);
        await expect(count).toHaveText('Rebuilt 0 times');
      });
    });
  });
});

// From repeated-rebuilds.spec.ts
test.describe('repeated-rebuilds', () => {
  test.describe('Manual list rebuilds', () => {
    test('@regression Repeated rebuilds increment the counter and recreate identical items', async ({
      page,
    }) => {
      let button: import('@playwright/test').Locator;
      let count: import('@playwright/test').Locator;

      await test.step('Navigate to /stale_element.', async () => {
        await page.goto('/stale_element');

        // expect: #render-count is "Rebuilt 0 times".
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
      });

      await test.step('Click "Rebuild the list" three times, asserting after each click.', async () => {
        button = page.locator('#rerender');
        count = page.locator('#render-count');

        await button.click();
        // expect: After click 1: #render-count is "Rebuilt 1 time".
        await expect(count).toHaveText('Rebuilt 1 time');

        await button.click();
        // expect: After click 2: #render-count is "Rebuilt 2 times".
        await expect(count).toHaveText('Rebuilt 2 times');

        await button.click();
        // expect: After click 3: #render-count is "Rebuilt 3 times".
        await expect(count).toHaveText('Rebuilt 3 times');
      });

      await test.step('Check the list after the third rebuild.', async () => {
        // expect: #items is a single ul and #items li count is 3.
        await expect(page.locator('ul#items')).toHaveCount(1);
        await expect(page.locator('#items li')).toHaveCount(3);

        // expect: Item texts are "Item 1", "Item 2", "Item 3" with data-index "1", "2", "3" and class "item".
        expect(
          await page.locator('#items li').evaluateAll((els) =>
            els.map((el) => ({
              text: el.textContent?.trim(),
              dataIndex: el.getAttribute('data-index'),
              className: el.getAttribute('class'),
            })),
          ),
        ).toEqual([
          { text: 'Item 1', dataIndex: '1', className: 'item' },
          { text: 'Item 2', dataIndex: '2', className: 'item' },
          { text: 'Item 3', dataIndex: '3', className: 'item' },
        ]);

        // expect: #timer-status is still "Timer: off".
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');
      });

      await test.step('Click "Rebuild the list" three more times.', async () => {
        await button.click();
        await button.click();
        await button.click();

        // expect: #render-count becomes "Rebuilt 6 times".
        await expect(count).toHaveText('Rebuilt 6 times');

        // expect: The list still contains exactly 3 items with the same texts and attributes.
        expect(
          await page.locator('#items li').evaluateAll((els) =>
            els.map((el) => ({
              text: el.textContent?.trim(),
              dataIndex: el.getAttribute('data-index'),
              className: el.getAttribute('class'),
            })),
          ),
        ).toEqual([
          { text: 'Item 1', dataIndex: '1', className: 'item' },
          { text: 'Item 2', dataIndex: '2', className: 'item' },
          { text: 'Item 3', dataIndex: '3', className: 'item' },
        ]);
      });
    });
  });
});

// From timer-2000ms.spec.ts
test.describe('timer-2000ms', () => {
  test.describe('Timer mode (?interval query parameter)', () => {
    test('@regression Enabling the timer with ?interval=2000 rebuilds the list automatically', async ({
      page,
    }) => {
      let items: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/stale_element?interval=2000.', async () => {
        await page.goto('/stale_element?interval=2000');

        // expect: #timer-status text is "Timer: every 2000 ms".
        await expect(page.locator('#timer-status')).toHaveText('Timer: every 2000 ms');

        // expect: #render-count text is "Rebuilt 0 times" on load.
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

        // expect: #items li count is 3 with texts "Item 1", "Item 2", "Item 3".
        items = page.locator('#items li');
        await expect(items).toHaveCount(3);
        await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
      });

      await test.step('Wait for the counter to change without clicking anything (poll with a timeout of ~5 s).', async () => {
        // expect: #render-count is no longer "Rebuilt 0 times".
        await expect(page.locator('#render-count')).not.toHaveText('Rebuilt 0 times', {
          timeout: 6000,
        });

        // expect: #render-count matches /^Rebuilt [1-9]\d* times?$/ (do not assert an exact count while the timer is running).
        await expect(page.locator('#render-count')).toHaveText(/^Rebuilt [1-9]\d* times?$/);

        // expect: #items still contains exactly 3 items with texts "Item 1", "Item 2", "Item 3" and data-index "1", "2", "3".
        await expect(items).toHaveCount(3);
        await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
        expect(
          await items.evaluateAll((els) => els.map((el) => el.getAttribute('data-index'))),
        ).toEqual(['1', '2', '3']);

        // expect: #rerender is still visible and enabled.
        await expect(page.locator('#rerender')).toBeVisible();
        await expect(page.locator('#rerender')).toBeEnabled();
      });
    });
  });
});

// From timer-invalid-intervals.spec.ts
test.describe('timer-invalid-intervals', () => {
  test.describe('Timer mode (?interval query parameter)', () => {
    test('@regression Values below 500 ms and malformed intervals keep the timer off', async ({
      page,
    }) => {
      await test.step('For each value in ["499", "0", "-1000", "abc", "500.5", ""], navigate to /stale_element?interval=<value>.', async () => {
        for (const value of ['499', '0', '-1000', 'abc', '500.5', '']) {
          await page.goto(`/stale_element?interval=${value}`);

          // expect: For every value #timer-status text is "Timer: off".
          await expect(page.locator('#timer-status')).toHaveText('Timer: off');

          // expect: For every value #render-count text is "Rebuilt 0 times" on load.
          await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

          // 2. Wait ~1.2 seconds and re-read the counter.
          // eslint-disable-next-line playwright/no-wait-for-timeout -- negative timing window: no timer should fire
          await page.waitForTimeout(1200);

          // expect: #render-count is still "Rebuilt 0 times" for each tested value (no automatic rebuilds occur).
          await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

          // expect: #items li count remains 3.
          await expect(page.locator('#items li')).toHaveCount(3);
        }
      });

      await test.step('Navigate to /stale_element?interval (parameter without a value) and wait ~1.2 seconds.', async () => {
        await page.goto('/stale_element?interval');
        // eslint-disable-next-line playwright/no-wait-for-timeout -- negative timing window: no timer should fire
        await page.waitForTimeout(1200);

        // expect: #timer-status is "Timer: off" and #render-count remains "Rebuilt 0 times".
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
      });

      await test.step('Navigate to /stale_element?interval=0500 (digits-only boundary value).', async () => {
        await page.goto('/stale_element?interval=0500');

        // expect: #timer-status text is "Timer: every 0500 ms" (the raw string is preserved in the label).
        await expect(page.locator('#timer-status')).toHaveText('Timer: every 0500 ms');

        // expect: Polling #render-count shows the counter advances to at least 1 within ~3 s.
        await expect
          .poll(
            async () => {
              const text = (await page.locator('#render-count').textContent()) ?? '';
              const match = text.match(/^Rebuilt (\d+) times?$/);
              return match ? parseInt(match[1], 10) : 0;
            },
            { timeout: 5000 },
          )
          .toBeGreaterThanOrEqual(1);

        // expect: #items still contains 3 items with texts "Item 1", "Item 2", "Item 3".
        const items = page.locator('#items li');
        await expect(items).toHaveCount(3);
        await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
      });
    });
  });
});

// From timer-minimum-500ms.spec.ts
test.describe('timer-minimum-500ms', () => {
  test.describe('Timer mode (?interval query parameter)', () => {
    test('@regression The minimum interval of 500 ms rebuilds repeatedly', async ({ page }) => {
      let items: import('@playwright/test').Locator;

      await test.step('Navigate to /stale_element?interval=500.', async () => {
        await page.goto('/stale_element?interval=500');

        // expect: #timer-status text is "Timer: every 500 ms".
        await expect(page.locator('#timer-status')).toHaveText('Timer: every 500 ms');

        // expect: #items li count is 3.
        items = page.locator('#items li');
        await expect(items).toHaveCount(3);
      });

      await test.step('Poll the number parsed from #render-count ("Rebuilt N time(s)") until it reaches at least 2.', async () => {
        const parseCount = async (): Promise<number> => {
          const text = (await page.locator('#render-count').textContent()) ?? '';
          const match = text.match(/^Rebuilt (\d+) times?$/);
          return match ? parseInt(match[1], 10) : 0;
        };
        await expect
          .poll(parseCount, { timeout: 5000, intervals: [100, 200, 300] })
          .toBeGreaterThanOrEqual(2);

        // expect: The parsed rebuild count is >= 2.
        expect(await parseCount()).toBeGreaterThanOrEqual(2);

        // expect: #timer-status is still "Timer: every 500 ms".
        await expect(page.locator('#timer-status')).toHaveText('Timer: every 500 ms');

        // expect: #items still has exactly one ul with 3 items: "Item 1", "Item 2", "Item 3".
        await expect(page.locator('ul#items')).toHaveCount(1);
        await expect(items).toHaveCount(3);
        await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
      });

      await test.step('Inspect the rebuilding state after the wait.', async () => {
        // expect: The first item still has class "item" and data-index "1".
        await expect(items.first()).toHaveAttribute('class', 'item');
        await expect(items.first()).toHaveAttribute('data-index', '1');

        // expect: #rerender is still visible and enabled.
        await expect(page.locator('#rerender')).toBeVisible();
        await expect(page.locator('#rerender')).toBeEnabled();
      });
    });
  });
});
