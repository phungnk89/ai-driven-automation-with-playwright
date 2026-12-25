// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Long press', () => {
  test('Short press and long hold produce distinct results', async ({ page }) => {
    let cx: number;
    let cy: number;
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to /pointer_events, scroll #long-press into view, and re-read its bounding box.', async () => {
      await page.goto('/pointer_events');
      const button = page.locator('#long-press');
      await button.scrollIntoViewIfNeeded();
      const box = await button.boundingBox();
      if (!box) throw new Error('Long press button has no bounding box');
      cx = box.x + box.width / 2;
      cy = box.y + box.height / 2;

      // expect: #press-result is Not pressed yet.
      result = page.locator('#press-result');
      await expect(result).toHaveText('Not pressed yet');
    });

    await test.step('Press at the button center, wait ~200 ms while still held, then release.', async () => {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
      await page.waitForTimeout(200);

      // expect: While held at ~200 ms, #press-result is still Not pressed yet.
      await expect(result).toHaveText('Not pressed yet');

      await page.mouse.up();

      // expect: After release, #press-result is Short press (hold for 800 ms).
      await expect(result).toHaveText('Short press (hold for 800 ms)');
    });

    await test.step('Press and hold again; wait ~900 ms while still held.', async () => {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
      await page.waitForTimeout(900);

      // expect: While still held, #press-result becomes Long press.
      await expect(result).toHaveText('Long press');

      await page.mouse.up();

      // expect: Release the mouse; #press-result remains Long press.
      await expect(result).toHaveText('Long press');
    });

    await test.step('Press again, wait ~100 ms, and release.', async () => {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
      await page.waitForTimeout(100);
      await page.mouse.up();

      // expect: #press-result becomes Short press (hold for 800 ms) again.
      await expect(result).toHaveText('Short press (hold for 800 ms)');
    });
  });
});
