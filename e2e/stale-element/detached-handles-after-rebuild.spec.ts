// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Manual list rebuilds', () => {
  test('Element handles from before a rebuild are detached after the list is rebuilt', async ({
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
