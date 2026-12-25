// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Right-Click Alert Behavior', () => {
  test('Accepting or dismissing the alert leaves the page unchanged and alerts repeat', async ({
    page,
  }) => {
    let records: Array<{ type: string; message: string }>;
    let mode: 'accept' | 'dismiss';
    let hotSpot: import('@playwright/test').Locator;

    await test.step("Navigate to https://the-internet.herokuapp.com/context_menu, set a JavaScript marker `window.__ctxMarker = 'kept'`, a...", async () => {
      records = [];
      mode = 'accept';
      page.on('dialog', async (dialog) => {
        records.push({ type: dialog.type(), message: dialog.message() });
        if (mode === 'accept') {
          await dialog.accept();
        } else {
          await dialog.dismiss();
        }
      });

      await page.goto('/context_menu');
      await page.evaluate(() => {
        (window as unknown as { __ctxMarker: string }).__ctxMarker = 'kept';
      });
      hotSpot = page.locator('#hot-spot');

      // expect: div#hot-spot is visible and `window.__ctxMarker` equals 'kept'.
      await expect(hotSpot).toBeVisible();
      expect(
        await page.evaluate(() => (window as unknown as { __ctxMarker: string }).__ctxMarker),
      ).toBe('kept');
    });

    await test.step('Right-click inside div#hot-spot twice in a row.', async () => {
      await hotSpot.click({ button: 'right' });
      await expect.poll(() => records.length).toBe(1);
      await hotSpot.click({ button: 'right' });
      await expect.poll(() => records.length).toBe(2);

      // expect: Two dialog events are emitted, each with type 'alert' and message 'You selected a context menu'.
      expect(records).toEqual([
        { type: 'alert', message: 'You selected a context menu' },
        { type: 'alert', message: 'You selected a context menu' },
      ]);

      // expect: After both are accepted, `window.__ctxMarker` is still 'kept' (the page was not reloaded) and the URL is unchanged.
      expect(
        await page.evaluate(() => (window as unknown as { __ctxMarker: string }).__ctxMarker),
      ).toBe('kept');
      await expect(page).toHaveURL('/context_menu');
    });

    await test.step('Right-click inside div#hot-spot a third time and dismiss the dialog instead of accepting it.', async () => {
      mode = 'dismiss';
      await hotSpot.click({ button: 'right' });
      await expect.poll(() => records.length).toBe(3);

      // expect: A third dialog event is emitted with the same type and message.
      expect(records[2]).toEqual({
        type: 'alert',
        message: 'You selected a context menu',
      });

      // expect: After dismissal, heading 'Context Menu' is visible, the URL is unchanged, and `window.__ctxMarker` is still 'kept'.
      await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
      await expect(page).toHaveURL('/context_menu');
      expect(
        await page.evaluate(() => (window as unknown as { __ctxMarker: string }).__ctxMarker),
      ).toBe('kept');
    });
  });
});
