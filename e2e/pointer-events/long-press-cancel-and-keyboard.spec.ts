// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Long press', () => {
  test('Leaving the button early cancels long press; keyboard does not trigger it', async ({
    page,
  }) => {
    let button: import('@playwright/test').Locator;
    let cx: number;
    let cy: number;
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to /pointer_events, scroll #long-press into view, and read its box.', async () => {
      await page.goto('/pointer_events');
      button = page.locator('#long-press');
      await button.scrollIntoViewIfNeeded();
      const box = await button.boundingBox();
      if (!box) throw new Error('Long press button has no bounding box');
      cx = box.x + box.width / 2;
      cy = box.y + box.height / 2;

      // expect: #press-result is Not pressed yet.
      result = page.locator('#press-result');
      await expect(result).toHaveText('Not pressed yet');
    });

    await test.step('Press at the button center, wait ~250 ms, then move the mouse ~120px below the button (leaving it) and wait ~900 ms.', async () => {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
      await page.waitForTimeout(250);
      await page.mouse.move(cx, cy + 120, { steps: 5 });
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
      await page.waitForTimeout(900);

      // expect: #press-result remains Not pressed yet (timer cancelled by pointerleave).
      await expect(result).toHaveText('Not pressed yet');

      await page.mouse.up();

      // expect: Release the mouse; #press-result is still Not pressed yet.
      await expect(result).toHaveText('Not pressed yet');
    });

    await test.step('Press and release the button with a short ~100 ms click.', async () => {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
      await page.waitForTimeout(100);
      await page.mouse.up();

      // expect: #press-result is Short press (hold for 800 ms).
      await expect(result).toHaveText('Short press (hold for 800 ms)');
    });

    await test.step('Reload the page to get a fresh state, focus #long-press, and press Space; then hold Space for ~1000 ms and release.', async () => {
      await page.reload();
      await expect(result).toHaveText('Not pressed yet');
      await button.focus();
      await page.keyboard.press('Space');

      // expect: #press-result remains Not pressed yet after the short Space press.
      await expect(result).toHaveText('Not pressed yet');

      await page.keyboard.down('Space');
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
      await page.waitForTimeout(1000);

      // expect: #press-result remains Not pressed yet while Space is held and after release (keyboard activation is not wired to the pointer handlers).
      await expect(result).toHaveText('Not pressed yet');
      await page.keyboard.up('Space');
      await expect(result).toHaveText('Not pressed yet');
    });
  });
});
